// ============================================
// ContributionHeatmap – GitHub-style activity calendar
// ============================================
import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import recommendationService from '../../services/recommendationService';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const DAYS   = ['Mon','','Wed','','Fri','','Sun'];
const WEEKS  = 13; // ~3 months

// Color levels based on activity count
const getColor = (count) => {
  if (!count || count === 0) return 'rgba(255,255,255,0.04)';
  if (count === 1) return 'rgba(108,99,255,0.35)';
  if (count === 2) return 'rgba(108,99,255,0.55)';
  if (count === 3) return 'rgba(108,99,255,0.75)';
  return 'rgba(108,99,255,0.95)';
};

/* ---- Tooltip rendered via portal so it's never clipped ---- */
const Tooltip = ({ anchor, day }) => {
  if (!anchor || !day) return null;

  const style = {
    position: 'fixed',
    left: anchor.x,
    top: anchor.y - 10,
    transform: 'translate(-50%, -100%)',
    background: '#1a1a2e',
    border: '1px solid rgba(108,99,255,0.3)',
    borderRadius: '10px',
    padding: '12px 16px',
    fontSize: '0.75rem',
    zIndex: 99999,
    boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
    pointerEvents: 'none',
    minWidth: '200px',
    maxWidth: '280px',
  };

  return createPortal(
    <div style={style}>
      <div style={{ fontWeight: 700, marginBottom: '6px', color: '#e0e0e0' }}>
        {new Date(day.dateStr + 'T00:00:00').toLocaleDateString('en-US', {
          weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
        })}
      </div>
      {day.count === 0 ? (
        <div style={{ color: '#888' }}>No activity</div>
      ) : (
        <>
          <div style={{ color: '#6c63ff', fontWeight: 600, marginBottom: '6px' }}>
            {day.count} contribution{day.count > 1 ? 's' : ''}
          </div>
          {day.details.map((d, i) => (
            <div key={i} style={{
              display: 'flex', gap: '6px', alignItems: 'center', padding: '3px 0',
              borderTop: i > 0 ? '1px solid rgba(255,255,255,0.05)' : 'none',
            }}>
              <span>{d.type === 'quiz' ? '🧪' : '📚'}</span>
              <span style={{ color: '#ccc', flex: 1 }}>{d.title}</span>
              {d.score !== undefined && (
                <span style={{
                  fontWeight: 700, fontSize: '0.8rem',
                  color: d.score >= 75 ? '#00d4aa' : '#ffb347',
                }}>
                  {d.score}%
                </span>
              )}
            </div>
          ))}
        </>
      )}
      {/* Arrow */}
      <div style={{
        position: 'absolute', bottom: -6, left: '50%', transform: 'translateX(-50%)',
        width: 0, height: 0,
        borderLeft: '6px solid transparent', borderRight: '6px solid transparent',
        borderTop: '6px solid #1a1a2e',
      }} />
    </div>,
    document.body
  );
};

/* ---- Heatmap cell ---- */
const Cell = ({ day, onHover, onLeave }) => {
  const ref = useRef(null);

  const handleEnter = () => {
    if (ref.current) {
      const rect = ref.current.getBoundingClientRect();
      onHover({ x: rect.left + rect.width / 2, y: rect.top }, day);
    }
  };

  return (
    <div
      ref={ref}
      onMouseEnter={handleEnter}
      onMouseLeave={onLeave}
      style={{
        width: 14,
        height: 14,
        borderRadius: '3px',
        background: getColor(day.count),
        border: '1px solid rgba(255,255,255,0.06)',
        cursor: 'pointer',
        transition: 'transform 0.15s ease, box-shadow 0.15s ease',
      }}
      onMouseOver={(e) => {
        e.currentTarget.style.transform = 'scale(1.4)';
        e.currentTarget.style.boxShadow = '0 0 8px rgba(108,99,255,0.5)';
      }}
      onMouseOut={(e) => {
        e.currentTarget.style.transform = 'scale(1)';
        e.currentTarget.style.boxShadow = 'none';
      }}
    />
  );
};

/* ---- Main Component ---- */
const ContributionHeatmap = () => {
  const [contributions, setContributions] = useState({});
  const [total, setTotal] = useState(0);
  const [streak, setStreak] = useState(0);
  const [tooltipData, setTooltipData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await recommendationService.getContributions();
        if (data) {
          setContributions(data.contributions || {});
          setTotal(data.total || 0);
          setStreak(data.streak || 0);
        }
      } catch (err) {
        console.error('Failed to load contributions', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // Build grid: 13 weeks × 7 days
  const today = new Date();
  const grid = [];
  const totalDays = WEEKS * 7;

  for (let i = totalDays - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split('T')[0];
    const entry = contributions[key];
    grid.push({
      date: d,
      dateStr: key,
      count: entry?.count || 0,
      details: entry?.details || [],
    });
  }

  // Group into weeks
  const weeks = [];
  for (let w = 0; w < WEEKS; w++) {
    weeks.push(grid.slice(w * 7, w * 7 + 7));
  }

  // Month labels
  const monthLabels = [];
  let lastMonth = -1;
  weeks.forEach((week, wi) => {
    const firstDay = week[0]?.date;
    if (firstDay) {
      const m = firstDay.getMonth();
      if (m !== lastMonth) {
        monthLabels.push({ label: MONTHS[m], col: wi });
        lastMonth = m;
      }
    }
  });

  const cellGap = 3;

  if (loading) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', color: '#888' }}>
        Loading activity...
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
        <div>
          <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>
            {total} contributions
          </span>
          <span style={{ fontSize: '0.75rem', color: '#888', marginLeft: '8px' }}>
            in the last {WEEKS * 7} days
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '1.2rem' }}>🔥</span>
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#ffb347' }}>
            {streak} day streak
          </span>
        </div>
      </div>

      {/* Month labels row */}
      <div style={{ position: 'relative', height: '16px', marginLeft: '30px', marginBottom: '2px' }}>
        {monthLabels.map(({ label, col }, i) => (
          <span key={i} style={{
            position: 'absolute',
            left: col * (14 + cellGap),
            fontSize: '0.65rem',
            color: '#888',
            fontWeight: 600,
          }}>
            {label}
          </span>
        ))}
      </div>

      {/* Grid */}
      <div style={{ display: 'flex', gap: '0' }}>
        {/* Day labels */}
        <div style={{
          display: 'flex', flexDirection: 'column', gap: `${cellGap}px`,
          marginRight: '6px',
        }}>
          {DAYS.map((d, i) => (
            <div key={i} style={{
              height: 14, display: 'flex', alignItems: 'center',
              fontSize: '0.6rem', color: '#888',
              width: '22px', justifyContent: 'flex-end',
            }}>
              {d}
            </div>
          ))}
        </div>

        {/* Week columns */}
        <div style={{ display: 'flex', gap: `${cellGap}px` }}>
          {weeks.map((week, wi) => (
            <div key={wi} style={{ display: 'flex', flexDirection: 'column', gap: `${cellGap}px` }}>
              {week.map((day, di) => (
                <Cell
                  key={di}
                  day={day}
                  onHover={(anchor, dayData) => setTooltipData({ anchor, day: dayData })}
                  onLeave={() => setTooltipData(null)}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'flex-end',
        gap: '4px', marginTop: '10px', fontSize: '0.65rem', color: '#888',
      }}>
        <span>Less</span>
        {[0, 1, 2, 3, 4].map(lvl => (
          <div key={lvl} style={{
            width: 12, height: 12, borderRadius: '2px',
            background: getColor(lvl),
            border: '1px solid rgba(255,255,255,0.06)',
          }} />
        ))}
        <span>More</span>
      </div>

      {/* Tooltip via portal */}
      {tooltipData && (
        <Tooltip anchor={tooltipData.anchor} day={tooltipData.day} />
      )}
    </div>
  );
};

export default ContributionHeatmap;
