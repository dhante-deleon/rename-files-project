from flask import Blueprint, request, jsonify
import os
from pathlib import Path
from .file_handler import FileHandler

api_bp = Blueprint('api', __name__, url_prefix='/api')
file_handler = FileHandler()

@api_bp.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({"status": "healthy", "message": "Server is running"}), 200

@api_bp.route('/directory', methods=['GET'])
def get_directory():
    """Get directory contents"""
    directory = request.args.get('path', str(Path.home()))
    result = file_handler.get_directory_contents(directory)
    
    if result.get("success"):
        return jsonify(result), 200
    else:
        return jsonify(result), 400

@api_bp.route('/rename', methods=['POST'])
def rename_file():
    """Rename a single file"""
    data = request.json
    
    if not data or 'old_path' not in data or 'new_name' not in data:
        return jsonify({"error": "Missing required fields", "success": False}), 400
    
    result = file_handler.rename_file(data['old_path'], data['new_name'])
    
    if result.get("success"):
        return jsonify(result), 200
    else:
        return jsonify(result), 400

@api_bp.route('/rename-batch', methods=['POST'])
def rename_batch():
    """Rename multiple files"""
    data = request.json
    
    if not data or 'renames' not in data:
        return jsonify({"error": "Missing renames field", "success": False}), 400
    
    result = file_handler.rename_batch(data['renames'])
    return jsonify(result), 200 if result["success"] else 400

@api_bp.route('/file-info', methods=['GET'])
def get_file_info():
    """Get file information"""
    file_path = request.args.get('path')
    
    if not file_path:
        return jsonify({"error": "Missing path parameter", "success": False}), 400
    
    result = file_handler.get_file_info(file_path)
    
    if result.get("success"):
        return jsonify(result), 200
    else:
        return jsonify(result), 400

@api_bp.route('/delete', methods=['POST'])
def delete_file():
    """Delete a file"""
    data = request.json
    
    if not data or 'path' not in data:
        return jsonify({"error": "Missing path field", "success": False}), 400
    
    result = file_handler.delete_file(data['path'])
    
    if result.get("success"):
        return jsonify(result), 200
    else:
        return jsonify(result), 400

@api_bp.route('/drives', methods=['GET'])
def get_drives():
    """Get available drives (Windows)"""
    import string
    import platform
    
    drives = []
    
    if platform.system() == 'Windows':
        for drive in string.ascii_uppercase:
            drive_path = f"{drive}:\\"
            if os.path.exists(drive_path):
                drives.append({"drive": drive, "path": drive_path})
    else:
        drives = [{"drive": "Home", "path": str(Path.home())}]
    
    return jsonify({"drives": drives, "success": True}), 200
