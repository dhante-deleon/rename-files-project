#!/usr/bin/env python3
"""
Quick Start Script for File Renamer Application
Run this script to set up and start the application
"""

import os
import sys
import subprocess
import platform
import webbrowser
from pathlib import Path
import time

def print_header():
    print("\n" + "="*50)
    print("  FILE RENAMER - QUICK START")
    print("="*50 + "\n")

def check_python_version():
    """Check if Python version is 3.8 or higher"""
    if sys.version_info < (3, 8):
        print("❌ Python 3.8 or higher is required")
        print(f"   Current version: {sys.version}")
        return False
    print(f"✅ Python {sys.version.split()[0]} detected")
    return True

def setup_backend():
    """Setup and run the backend server"""
    print("\n📦 Setting up backend...")
    
    backend_path = Path(__file__).parent / "backend"
    os.chdir(backend_path)
    
    # Create virtual environment
    venv_path = backend_path / "venv"
    if not venv_path.exists():
        print("   Creating virtual environment...")
        subprocess.run([sys.executable, "-m", "venv", "venv"], check=True)
    
    # Activate virtual environment and install dependencies
    if platform.system() == "Windows":
        activate_script = venv_path / "Scripts" / "activate.bat"
        pip_executable = venv_path / "Scripts" / "pip.exe"
    else:
        activate_script = venv_path / "bin" / "activate"
        pip_executable = venv_path / "bin" / "pip"
    
    print("   Installing dependencies...")
    subprocess.run([str(pip_executable), "install", "-r", "requirements.txt"], check=True)
    
    print("✅ Backend setup complete")
    
    # Start backend server
    print("\n🚀 Starting backend server...")
    python_executable = venv_path / "Scripts" / "python.exe" if platform.system() == "Windows" else venv_path / "bin" / "python"
    
    server_process = subprocess.Popen(
        [str(python_executable), "run.py"],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE
    )
    
    # Wait for server to start
    print("   Waiting for server to start...")
    time.sleep(3)
    
    return server_process

def open_frontend():
    """Open the frontend in the default browser"""
    print("\n🌐 Starting frontend server...")
    
    frontend_path = Path(__file__).parent / "frontend"
    os.chdir(frontend_path)
    
    # Start frontend server on port 8000
    frontend_process = subprocess.Popen(
        [sys.executable, "-m", "http.server", "8000"],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE
    )
    
    # Wait for server to start
    time.sleep(2)
    
    frontend_url = "http://localhost:8000"
    
    try:
        webbrowser.open(frontend_url)
        print(f"✅ Frontend opened: {frontend_url}")
    except Exception as e:
        print(f"⚠️  Could not open browser automatically")
        print(f"   Please open manually: {frontend_url}")
    
    return frontend_process, frontend_url

def main():
    print_header()
    
    # Check Python version
    if not check_python_version():
        sys.exit(1)
    
    try:
        # Setup and start backend
        server_process = setup_backend()
        
        # Open frontend
        frontend_process, frontend_url = open_frontend()
        
        print("\n" + "="*50)
        print("✨ FILE RENAMER IS READY!")
        print("="*50)
        print("\n📋 Information:")
        print("   Backend API: http://localhost:5000/api")
        print("   Frontend: http://localhost:8000")
        print("\n💡 Tips:")
        print("   - Press Ctrl+C to stop both servers")
        print("   - Check the terminal for any error messages")
        print("   - If port 8000 is in use, try refreshing your browser")
        print("\n" + "="*50 + "\n")
        
        # Keep the script running
        try:
            # Wait for both processes
            while True:
                time.sleep(1)
                if server_process.poll() is not None or frontend_process.poll() is not None:
                    break
        except KeyboardInterrupt:
            print("\n⛔ Shutting down servers...")
            server_process.terminate()
            frontend_process.terminate()
            server_process.wait()
            frontend_process.wait()
            print("✅ Servers stopped")
    
    except Exception as e:
        print(f"\n❌ Error: {e}")
        print("\n📖 Please check the README.md for manual setup instructions")
        sys.exit(1)

if __name__ == "__main__":
    main()
