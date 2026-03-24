import os
import sys
import argparse

DELIM_PREFIX = '--- FILE: '
DELIM_SUFFIX = ' ---'

def split_and_create_files(input_file, base_dir='.'):
    with open(input_file, 'r', encoding='utf-8') as f:
        lines = f.readlines()

    current_path = None
    buffer = []
    created = []

    for line in lines:
        if line.startswith(DELIM_PREFIX) and line.rstrip().endswith(DELIM_SUFFIX):
            # If we were collecting a previous file, flush it
            if current_path is not None:
                write_file(base_dir, current_path, ''.join(buffer))
                created.append(current_path)
                buffer = []

            # Extract path between prefix and suffix
            header = line.strip()
            path = header[len(DELIM_PREFIX):-len(DELIM_SUFFIX)].strip()
            current_path = path
        else:
            # Normal content line
            if current_path is not None:
                buffer.append(line)

    # Flush last file
    if current_path is not None and buffer:
        write_file(base_dir, current_path, ''.join(buffer))
        created.append(current_path)

    print(f'Created {len(created)} files:')
    for p in created:
        print(' -', p)

def write_file(base_dir, rel_path, content):
    full_path = os.path.join(base_dir, rel_path)
    os.makedirs(os.path.dirname(full_path), exist_ok=True)
    with open(full_path, 'w', encoding='utf-8') as f:
        f.write(content)

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('input_file', help='Consolidated file path')
    parser.add_argument('--base-dir', default='tuition-app', help='Base directory to create files in')
    args = parser.parse_args()
    split_and_create_files(args.input_file, base_dir=args.base_dir)
