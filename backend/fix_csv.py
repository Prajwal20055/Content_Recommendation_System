import sys
import re
import os

file_path = os.path.abspath(os.path.join('.', '..', 'Content_recommendation_system', 'ml_model', 'dataset', 'learning_resources.csv'))
with open(file_path, 'r', encoding='utf-8') as f:
    lines = f.readlines()

new_lines = [lines[0].strip()]

for i, line in enumerate(lines[1:]):
    line = line.strip()
    if not line: continue
    
    parts = line.rsplit(',', 4)
    left_parts = parts[0].split(',', 3)
    
    resource_id = left_parts[0]
    title = left_parts[1]
    type_ = left_parts[2]
    tags = left_parts[3]
    
    difficulty = parts[1]
    category = parts[2]
    description = parts[3]
    url = parts[4]
    
    # Quote the tags and description
    tags = f'"{tags}"'
    description = f'"{description}"'
    
    new_line = f'{resource_id},{title},{type_},{tags},{difficulty},{category},{description},{url}'
    new_lines.append(new_line)

with open(file_path, 'w', encoding='utf-8') as f:
    f.write('\n'.join(new_lines) + '\n')

print('Fixed CSV format.')
