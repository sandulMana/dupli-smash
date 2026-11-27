import argparse
import hashlib
from collections import defaultdict
from pathlib import Path


# function to create hashvalues for a file
def hash_file(path):
    # set up hasher
    digest = hashlib.sha256()
    # opening the incoming path as a file
    with path.open("rb") as file:
        # iterating through 1MiB chunks of the file until the end
        for chunk in iter(lambda: file.read(1024 * 1024), b""):
            # iteratively adding chunk to hash sequence
            digest.update(chunk)
    # return hash as a human readable string instead of bytes
    return digest.hexdigest()

def scan_folder(folder: Path, baseline: bool = False):
    size_hash = defaultdict(list)

    for path in folder.rglob("*"):
        if not path.is_symlink() and path.is_file():
            size_hash[path.stat().st_size].append(path)

    files_by_hash = defaultdict(list)
    files_hashed = 0
    
    # rglob returns the files in whatever order the system has set

    # purpose: create hashmap of hash value to the path, only adding groups with more than 1 path
    for (size, paths) in size_hash.items():
        if baseline or len(paths) > 1:
            for path in paths:
                files_by_hash[(size, hash_file(path))].append(path)
                files_hashed+=1

    duplicate_groups = []
    bytes_saved = 0
    # purpose: create array of groups with the same hashcode/byte count
    for (size, hashcode), paths in files_by_hash.items():
        if len(paths) > 1:
            bytes_saved += (len(paths) -1 ) * size
            duplicate_groups.append(paths)

    return {
        "duplicate_groups": duplicate_groups,
        "files_hashed": files_hashed,
        "bytes_saved": bytes_saved
    }
    
    
def main():
    # parser reads the folder argument
    parser = argparse.ArgumentParser(description="Find duplicate files.")
    parser.add_argument('folder', type=Path)
    parser.add_argument(
        "--baseline",
        action="store_true",
        help="Hash every file without filtering by size first."
    )
    args = parser.parse_args()

    # check if the argument is actually a folder
    if not args.folder.is_dir():
        parser.error(f"Not a folder: {args.folder}")
    
    results = scan_folder(args.folder, args.baseline)

    print(f"Duplicate Groups: {results["duplicate_groups"]}")
    print(f"Files Hashed: {results["files_hashed"]}")
    
    
if __name__ == "__main__":
    main()



