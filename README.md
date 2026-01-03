# File Renamer - Modern Dashboard Application

A sleek, modern web-based file renaming application built with Python Flask backend and responsive HTML/CSS/JavaScript frontend.

## Features

✨ **Modern UI/UX**
- Beautiful dark theme dashboard with gradient accents
- Responsive design that works on desktop, tablet, and mobile
- Smooth animations and transitions
- Intuitive file browsing interface

📁 **File Management**
- Browse directories recursively
- View detailed file information (size, type, path)
- Single file rename with preview
- Batch rename multiple files at once
- Delete files with confirmation
- Search and filter files in real-time

🚀 **Smart Navigation**
- Breadcrumb navigation
- Quick access to drives (Windows) or home directory (Linux/Mac)
- Recent files history
- Home button for quick navigation

⚡ **Performance**
- Fast API responses
- Efficient file operations
- Lightweight and responsive

## Project Structure

```
rename-files-project/
├── backend/
│   ├── app/
│   │   ├── __init__.py          # Flask app factory
│   │   ├── file_handler.py      # File operation logic
│   │   └── routes.py            # API endpoints
│   ├── run.py                   # Application entry point
│   ├── requirements.txt         # Python dependencies
│   └── .env                     # Environment variables
│
├── frontend/
│   ├── index.html               # Main HTML file
│   ├── styles.css               # Modern CSS styling
│   └── app.js                   # JavaScript functionality
│
└── README.md
```

## Installation & Setup

### Prerequisites
- Python 3.8 or higher
- Modern web browser (Chrome, Firefox, Safari, Edge)
- Windows, macOS, or Linux

### Backend Setup

1. **Navigate to the backend directory:**
   ```bash
   cd backend
   ```

2. **Create a virtual environment (recommended):**
   
   On Windows:
   ```bash
   python -m venv venv
   venv\Scripts\activate
   ```
   
   On macOS/Linux:
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Run the server:**
   ```bash
   python run.py
   ```

   The server will start on `http://localhost:5000`

### Frontend Setup

1. **Open the frontend:**
   - Open `frontend/index.html` in your web browser
   - Or serve it with a local server:
   
   ```bash
   cd frontend
   python -m http.server 8000
   ```
   
   Then visit `http://localhost:8000`

## API Endpoints

### `GET /api/health`
Health check endpoint

### `GET /api/directory`
Get directory contents
- Query params: `path` (directory path)
- Returns: Files, directories, and navigation info

### `POST /api/rename`
Rename a single file
- Body: `{ "old_path": string, "new_name": string }`

### `POST /api/rename-batch`
Rename multiple files
- Body: `{ "renames": [{ "old_path": string, "new_name": string }] }`

### `GET /api/file-info`
Get detailed file information
- Query params: `path` (file path)

### `POST /api/delete`
Delete a file
- Body: `{ "path": string }`

### `GET /api/drives`
Get available drives (Windows only)

## Usage Guide

### Browsing Files
1. The application opens in the home directory by default
2. Double-click any folder to navigate into it
3. Use breadcrumb navigation to move between directories
4. Use the search bar to filter files in the current directory

### Renaming Files
**Single Rename:**
1. Click the pencil icon on any file, or double-click the file
2. Enter the new filename in the modal
3. Click "Rename" to confirm

**Batch Rename:**
1. Go to "Batch Rename" tab
2. Select files from the browser or drag them
3. Edit the new names directly in the list
4. Click "Apply Renames" to confirm all changes

### Recent Files
- The "Recent Files" tab shows your recently renamed files
- Click any file to quickly rename it again

## Technologies Used

### Backend
- **Flask** - Web framework
- **Flask-CORS** - Cross-Origin Resource Sharing
- **Requests** - HTTP library for future API integrations
- **Python pathlib** - File path operations
- **Python shutil** - File operations

### Frontend
- **HTML5** - Structure
- **CSS3** - Styling with CSS Variables and Grid/Flexbox
- **JavaScript (ES6+)** - Interactivity
- **Font Awesome 6** - Icons

## Customization

### Color Scheme
Edit the CSS variables in `frontend/styles.css`:
```css
:root {
    --primary-color: #6366f1;
    --primary-dark: #4f46e5;
    /* ... more colors ... */
}
```

### API Base URL
If running on a different server, update in `frontend/app.js`:
```javascript
const API_BASE = 'http://your-server:5000/api';
```

## Security Notes

- The application prevents directory traversal attacks
- Files are validated before operations
- Permission errors are gracefully handled
- Consider adding authentication for production use

## Troubleshooting

### Port Already in Use
If port 5000 is already in use, change in `backend/.env`:
```
PORT=5001
```

### CORS Errors
CORS is enabled by default. If issues persist:
1. Check that both frontend and backend URLs are correct
2. Ensure the backend server is running

### File Access Issues
- On Windows, ensure you have read/write permissions to the directories
- On Linux/macOS, check file permissions

## Future Enhancements

- [ ] Authentication & user accounts
- [ ] File undo/redo functionality
- [ ] Advanced search with filters
- [ ] File preview system
- [ ] Bulk file operations
- [ ] Integration with cloud storage
- [ ] Dark/Light theme toggle
- [ ] Keyboard shortcuts

## License

This project is open source and available under the MIT License.

## Support

For issues, questions, or suggestions, please create an issue or contact the development team.

---

**Enjoy organizing your files with style!** 🚀
