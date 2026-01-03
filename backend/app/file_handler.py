import os
import shutil
from pathlib import Path
import requests
from typing import List, Dict, Any

class FileHandler:
    def __init__(self):
        self.session = requests.Session()
    
    def get_directory_contents(self, directory: str) -> Dict[str, Any]:
        """Get list of files and directories in a given path"""
        try:
            path = Path(directory).resolve()
            
            if not path.exists():
                return {"error": "Path does not exist", "success": False}
            
            if not path.is_dir():
                return {"error": "Path is not a directory", "success": False}
            
            contents = {
                "current_path": str(path),
                "parent_path": str(path.parent) if path.parent != path else None,
                "files": [],
                "directories": [],
                "success": True
            }
            
            for item in sorted(path.iterdir()):
                try:
                    if item.is_dir():
                        contents["directories"].append({
                            "name": item.name,
                            "path": str(item),
                            "type": "directory"
                        })
                    else:
                        size = item.stat().st_size
                        contents["files"].append({
                            "name": item.name,
                            "path": str(item),
                            "type": "file",
                            "size": self._format_size(size),
                            "size_bytes": size,
                            "extension": item.suffix.lower()
                        })
                except (PermissionError, OSError):
                    continue
            
            return contents
            
        except Exception as e:
            return {"error": str(e), "success": False}
    
    def rename_file(self, old_path: str, new_name: str) -> Dict[str, Any]:
        """Rename a file"""
        try:
            old_path_obj = Path(old_path).resolve()
            
            if not old_path_obj.exists():
                return {"error": "File does not exist", "success": False}
            
            # Prevent directory traversal attacks
            if ".." in new_name:
                return {"error": "Invalid filename", "success": False}
            
            # Get the new path
            new_path_obj = old_path_obj.parent / new_name
            
            if new_path_obj.exists():
                return {"error": "A file with this name already exists", "success": False}
            
            # Rename the file
            old_path_obj.rename(new_path_obj)
            
            return {
                "success": True,
                "message": f"File renamed successfully",
                "old_name": old_path_obj.name,
                "new_name": new_name,
                "new_path": str(new_path_obj)
            }
            
        except PermissionError:
            return {"error": "Permission denied", "success": False}
        except Exception as e:
            return {"error": str(e), "success": False}
    
    def rename_batch(self, renames: List[Dict[str, str]]) -> Dict[str, Any]:
        """Rename multiple files"""
        results = {
            "success": True,
            "successful": [],
            "failed": []
        }
        
        for rename_item in renames:
            result = self.rename_file(rename_item["old_path"], rename_item["new_name"])
            if result["success"]:
                results["successful"].append(rename_item)
            else:
                results["failed"].append({
                    "item": rename_item,
                    "error": result.get("error", "Unknown error")
                })
        
        results["success"] = len(results["failed"]) == 0
        return results
    
    def get_file_info(self, file_path: str) -> Dict[str, Any]:
        """Get detailed information about a file"""
        try:
            path_obj = Path(file_path).resolve()
            
            if not path_obj.exists():
                return {"error": "File does not exist", "success": False}
            
            stat = path_obj.stat()
            
            return {
                "success": True,
                "name": path_obj.name,
                "path": str(path_obj),
                "size": self._format_size(stat.st_size),
                "size_bytes": stat.st_size,
                "created": stat.st_ctime,
                "modified": stat.st_mtime,
                "extension": path_obj.suffix.lower(),
                "is_dir": path_obj.is_dir()
            }
            
        except Exception as e:
            return {"error": str(e), "success": False}
    
    def delete_file(self, file_path: str) -> Dict[str, Any]:
        """Delete a file"""
        try:
            path_obj = Path(file_path).resolve()
            
            if not path_obj.exists():
                return {"error": "File does not exist", "success": False}
            
            if path_obj.is_dir():
                shutil.rmtree(path_obj)
            else:
                path_obj.unlink()
            
            return {
                "success": True,
                "message": "File deleted successfully"
            }
            
        except PermissionError:
            return {"error": "Permission denied", "success": False}
        except Exception as e:
            return {"error": str(e), "success": False}
    
    @staticmethod
    def _format_size(size_bytes: int) -> str:
        """Format bytes to human-readable size"""
        for unit in ['B', 'KB', 'MB', 'GB']:
            if size_bytes < 1024:
                return f"{size_bytes:.2f} {unit}"
            size_bytes /= 1024
        return f"{size_bytes:.2f} TB"
