from pathlib import Path
import webview
from scan import scan_folder
import sys
from send2trash import send2trash
from scan import hash_file, scan_folder

class DesktopAPI:
    def __init__(self):
        self._groups = {}
    def choose_and_scan(self):
        selected = webview.windows[0].create_file_dialog(
            webview.FileDialog.FOLDER
        )

        if not selected:
            return None
        
        result = scan_folder(Path(selected[0]))
        self._groups = {}
        for group in result["duplicate_groups"]:
            group_id = str(group[0])
            file_paths = []
            for path in group:
                file_paths.append(str(path))
            
            self._groups[group_id] = file_paths



        groups_as_strings = []
        for group in result["duplicate_groups"]:
            curr_group = []
            for path in group:
                curr_group.append(str(path))
            groups_as_strings.append(curr_group)

        return {
            "files_hashed": result["files_hashed"],
            "duplicate_groups": groups_as_strings,
            "bytes_saved": result["bytes_saved"],
        }
    def smash(self, keepers):
        moves = []
        for group_id, kept_path in keepers.items():
            group = self._groups.get(group_id)
            if not group or kept_path not in group:
                raise ValueError("These results are stale. Scan the folder again.")

            for path in group:
                if path != kept_path:
                    moves.append((Path(kept_path), Path(path)))

        if not moves or not webview.windows[0].create_confirmation_dialog(
            "Move files to Trash?",
            f"Move {len(moves)} extra copies to Trash?",
        ):
            return None

        self._groups = {}
        moved = 0
        skipped = []
        moved_bytes = 0
        for keeper, candidate in moves:
            try: 
                if (
                keeper.is_symlink()
                or candidate.is_symlink()
                or not keeper.is_file()
                or not candidate.is_file()
                or hash_file(keeper) != hash_file(candidate)
            ):
                    skipped.append(str(candidate))
                    continue
                size = candidate.stat().st_size
                send2trash(str(candidate))
                moved += 1
                moved_bytes += size
                

            except OSError:
                skipped.append(str(candidate))
            
        return {
            "moved": moved,
            "skipped": skipped,
            "moved_bytes":moved_bytes
        }

frontend_url = "http://127.0.0.1:5173" if "--dev" in sys.argv else str(frontend_html)
if __name__ == "__main__":
    webview.create_window(
        "Dupli-Smash",
        frontend_url,
        js_api=DesktopAPI()
    )
    webview.start()