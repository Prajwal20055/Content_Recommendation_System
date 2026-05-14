// ============================================
// Loader Component – QuizIQ
// ============================================

const Loader = ({ size = 'md', text = 'Loading...', fullPage = false }) => {
  const sizes = {
    sm: { ring: 24, border: 3 },
    md: { ring: 40, border: 4 },
    lg: { ring: 64, border: 5 },
  };

  const { ring, border } = sizes[size] || sizes.md;

  const spinner = (
    <div style={{
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      gap: '16px',
    }}>
      <div
        role="status"
        aria-label="Loading"
        style={{
          width: ring, height: ring,
          borderRadius: '50%',
          border: `${border}px solid var(--color-border)`,
          borderTopColor: 'var(--color-primary)',
          borderRightColor: 'var(--color-secondary)',
          animation: 'spin 0.8s linear infinite',
        }}
      />
      {text && (
        <span style={{
          fontSize: 'var(--font-size-sm)',
          color: 'var(--color-text-muted)',
          animation: 'pulse 2s ease-in-out infinite',
        }}>
          {text}
        </span>
      )}
    </div>
  );

  if (fullPage) {
    return (
      <div
        id="fullpage-loader"
        style={{
          position: 'fixed', inset: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'var(--color-bg-primary)',
          zIndex: 9999,
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div style={{
            fontSize: '48px', marginBottom: '24px',
            animation: 'float 2s ease-in-out infinite',
          }}>
            ⚡
          </div>
          {spinner}
        </div>
      </div>
    );
  }

  return spinner;
};

export default Loader;
