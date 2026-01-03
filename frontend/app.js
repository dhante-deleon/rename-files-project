const API_BASE = 'http://localhost:5000/api';
let currentPath = null;
let recentFiles = [];
let batchRenames = [];
let currentRenameFile = null;

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

async function initializeApp() {
    try {
        console.log('Initializing app...');
        setupEventListeners();
        console.log('Event listeners set up');
        
        await loadDrives();
        console.log('Drives loaded');
        
        await navigateToHome();
        console.log('Navigation to home complete');
    } catch (error) {
        console.error('Initialization error:', error);
        showToast('Failed to initialize app. Please refresh the page.', 'error');
    }
}

// Setup Event Listeners
function setupEventListeners() {
    try {
        // Navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const view = item.dataset.view;
                switchView(view);
            });
        });

        // File Browser
        const homeBtn = document.getElementById('homeBtn');
        if (homeBtn) homeBtn.addEventListener('click', navigateToHome);
        
        const refreshBtn = document.getElementById('refreshBtn');
        if (refreshBtn) refreshBtn.addEventListener('click', refreshCurrentDirectory);
        
        const viewToggle = document.getElementById('viewToggle');
        if (viewToggle) viewToggle.addEventListener('click', toggleGridView);
        
        const searchInput = document.getElementById('searchInput');
        if (searchInput) searchInput.addEventListener('input', filterFiles);
        
        const batchSelectBtn = document.getElementById('batchSelectBtn');
        if (batchSelectBtn) {
            batchSelectBtn.addEventListener('click', selectFilesFromBrowser);
        }

        // Batch Rename
        const selectFilesBtn = document.getElementById('selectFilesBtn');
        if (selectFilesBtn) {
            console.log('Setting up selectFilesBtn listener');
            selectFilesBtn.addEventListener('click', openFileDialog);
        } else {
            console.error('selectFilesBtn element not found!');
        }
        
        const fileInput = document.getElementById('fileInput');
        if (fileInput) {
            console.log('Setting up fileInput listener');
            fileInput.addEventListener('change', handleFileSelection);
        } else {
            console.error('fileInput element not found!');
        }
        
        const clearBatchBtn = document.getElementById('clearBatchBtn');
        if (clearBatchBtn) clearBatchBtn.addEventListener('click', clearBatchList);
        
        const applyBatchBtn = document.getElementById('applyBatchBtn');
        if (applyBatchBtn) applyBatchBtn.addEventListener('click', applyBatchRenames);

        const uploadArea = document.getElementById('uploadArea');
        if (uploadArea) {
            uploadArea.addEventListener('dragover', (e) => {
                e.preventDefault();
                uploadArea.classList.add('active');
            });
            uploadArea.addEventListener('dragleave', () => {
                uploadArea.classList.remove('active');
            });
            uploadArea.addEventListener('drop', (e) => {
                e.preventDefault();
                uploadArea.classList.remove('active');
            });
        }

        // Modals
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal');
                if (modal) {
                    modal.classList.add('hidden');
                }
            });
        });

        document.getElementById('cancelRenameBtn')?.addEventListener('click', () => {
            document.getElementById('renameModal').classList.add('hidden');
        });

        document.getElementById('confirmRenameBtn')?.addEventListener('click', confirmRename);

        // Info button
        document.getElementById('infoBtn')?.addEventListener('click', () => {
            document.getElementById('infoModal').classList.remove('hidden');
        });

        // Menu toggle for mobile
        const menuToggle = document.getElementById('menuToggle');
        if (menuToggle) {
            menuToggle.addEventListener('click', toggleSidebar);
        }

        const closeSidebarBtn = document.getElementById('closeSidebar');
        if (closeSidebarBtn) {
            closeSidebarBtn.addEventListener('click', closeSidebar);
        }

        // Close sidebar when nav item is clicked on mobile
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', () => {
                if (window.innerWidth < 768) {
                    closeSidebar();
                }
            });
        });
        
        console.log('All event listeners set up successfully');
    } catch (error) {
        console.error('Error setting up event listeners:', error);
    }
}

// View Management
function switchView(viewName) {
    document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('bg-indigo-500/20', 'border-l-2', 'border-indigo-500', 'text-indigo-300');
        item.classList.add('hover:bg-slate-700/50', 'text-gray-400', 'hover:text-gray-200');
    });

    const viewElement = document.getElementById(`${viewName}-view`);
    if (viewElement) {
        viewElement.classList.remove('hidden');
    }

    const navItem = document.querySelector(`[data-view="${viewName}"]`);
    if (navItem) {
        navItem.classList.remove('hover:bg-slate-700/50', 'text-gray-400', 'hover:text-gray-200');
        navItem.classList.add('bg-indigo-500/20', 'border-l-2', 'border-indigo-500', 'text-indigo-300');
    }

    if (viewName === 'recent') {
        displayRecentFiles();
    }
}

function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    if (sidebar) {
        sidebar.classList.toggle('hidden');
        // Prevent body scroll when sidebar is open on mobile
        if (!sidebar.classList.contains('hidden')) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'auto';
        }
    }
}

function closeSidebar() {
    const sidebar = document.getElementById('sidebar');
    if (sidebar && window.innerWidth < 768) {
        sidebar.classList.add('hidden');
        document.body.style.overflow = 'auto';
    }
}

// API Calls
async function fetchAPI(endpoint, method = 'GET', data = null) {
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json'
        }
    };

    if (data) {
        options.body = JSON.stringify(data);
    }

    try {
        console.log(`API Call: ${method} ${API_BASE}${endpoint}`);
        const response = await fetch(`${API_BASE}${endpoint}`, options);
        
        if (!response.ok) {
            try {
                const error = await response.json();
                throw new Error(error.error || `HTTP ${response.status}`);
            } catch (parseError) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
        }
        
        const result = await response.json();
        console.log(`API Success: ${endpoint}`, result);
        return result;
    } catch (error) {
        console.error(`API Error (${endpoint}):`, error);
        if (!endpoint.includes('/drives')) { // Don't show toast for drives endpoint
            showToast(`API Error: ${error.message}`, 'error');
        }
        throw error;
    }
}

// Directory Navigation
async function navigateToHome() {
    try {
        console.log('Navigating to home...');
        // Try to get home directory from the backend
        const data = await fetchAPI('/drives');
        console.log('Drives data:', data);
        
        if (data.drives && data.drives.length > 0) {
            // Use the first drive/home directory
            const homeDir = data.drives[0].path;
            console.log('Home directory:', homeDir);
            await navigateTo(homeDir);
        } else {
            // Fallback to C:\ or /home
            console.log('No drives found, using fallback');
            await navigateTo('C:\\');
        }
    } catch (error) {
        console.error('Navigation error:', error);
        // Fallback: try common paths
        try {
            console.log('Trying fallback path C:\\Users');
            await navigateTo('C:\\Users');
        } catch (err) {
            try {
                console.log('Trying fallback path C:\\');
                await navigateTo('C:\\');
            } catch (err2) {
                console.error('All navigation attempts failed');
                showToast('Failed to load files. Check if backend is running.', 'error');
            }
        }
    }
}

async function navigateTo(path) {
    try {
        const data = await fetchAPI(`/directory?path=${encodeURIComponent(path)}`);
        currentPath = data.current_path;
        displayFiles(data);
        updateBreadcrumb(data.current_path);
        switchView('browser');
    } catch (error) {
        console.error('Navigation error:', error);
    }
}

function updateBreadcrumb(fullPath) {
    const breadcrumb = document.getElementById('breadcrumb');
    breadcrumb.innerHTML = '';

    const parts = fullPath.replace(/\\/g, '/').split('/').filter(p => p);

    parts.forEach((part, index) => {
        const isLast = index === parts.length - 1;

        const item = document.createElement('button');
        item.className = `text-sm px-2 py-1 rounded-md transition-colors ${
            isLast 
                ? 'text-gray-200 cursor-default' 
                : 'text-gray-400 hover:bg-slate-700 hover:text-gray-200 cursor-pointer'
        }`;
        item.textContent = part;
        
        if (!isLast) {
            const path = '/' + parts.slice(0, index + 1).join('/');
            item.addEventListener('click', () => navigateTo(path));
        }

        breadcrumb.appendChild(item);
    });
}

function displayFiles(data) {
    const filesList = document.getElementById('filesList');
    filesList.innerHTML = '';

    const allItems = [
        ...(data.directories || []),
        ...(data.files || [])
    ];

    if (allItems.length === 0) {
        filesList.innerHTML = '<div class="col-span-full flex flex-col items-center justify-center py-12"><i class="fas fa-folder-open text-4xl text-gray-500 mb-3"></i><p class="text-gray-400">This folder is empty</p></div>';
        return;
    }

    allItems.forEach(item => {
        const fileItem = createFileItem(item, data.current_path);
        filesList.appendChild(fileItem);
    });
}

function createFileItem(item, currentPath) {
    const div = document.createElement('div');
    div.className = 'group relative bg-slate-800/40 border border-slate-700/50 hover:border-indigo-500/50 rounded-lg p-4 cursor-pointer transition-all duration-200 hover:shadow-lg hover:shadow-indigo-500/10';
    div.dataset.path = item.path;

    const iconMap = {
        directory: 'fas fa-folder-open',
        '.pdf': 'fas fa-file-pdf',
        '.doc': 'fas fa-file-word',
        '.docx': 'fas fa-file-word',
        '.xls': 'fas fa-file-excel',
        '.xlsx': 'fas fa-file-excel',
        '.ppt': 'fas fa-file-powerpoint',
        '.pptx': 'fas fa-file-powerpoint',
        '.zip': 'fas fa-file-zipper',
        '.rar': 'fas fa-file-zipper',
        '.jpg': 'fas fa-image',
        '.jpeg': 'fas fa-image',
        '.png': 'fas fa-image',
        '.gif': 'fas fa-image',
        '.mp3': 'fas fa-music',
        '.wav': 'fas fa-music',
        '.mp4': 'fas fa-video',
        '.avi': 'fas fa-video',
        '.txt': 'fas fa-file-lines',
        '.json': 'fas fa-brackets-curly',
        '.js': 'fas fa-brackets-curly',
        '.py': 'fas fa-brackets-curly',
    };

    const icon = item.type === 'directory' ? 'fas fa-folder-open' : (iconMap[item.extension] || 'fas fa-file');

    const html = `
        <div class="flex flex-col items-center justify-center h-full">
            <div class="text-4xl text-indigo-400 mb-3"><i class="${icon}"></i></div>
            <div class="text-center text-sm font-medium text-gray-200 line-clamp-2 mb-1">${escapeHtml(item.name)}</div>
            ${item.type === 'file' ? `<div class="text-xs text-gray-500">${item.size}</div>` : ''}
            <div class="hidden group-hover:flex absolute inset-0 bg-black/60 rounded-lg items-center justify-center gap-2">
                ${item.type === 'directory' ? `<button class="action-btn w-10 h-10 flex items-center justify-center bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg transition-colors" title="Open">
                    <i class="fas fa-arrow-right text-sm"></i>
                </button>` : `<button class="action-btn w-10 h-10 flex items-center justify-center bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg transition-colors" title="Rename">
                    <i class="fas fa-pen text-sm"></i>
                </button>`}
                ${item.type === 'file' ? `<button class="action-btn w-10 h-10 flex items-center justify-center bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors danger" title="Delete">
                    <i class="fas fa-trash text-sm"></i>
                </button>` : ''}
            </div>
        </div>
    `;

    div.innerHTML = html;

    // Double click to open or select
    div.addEventListener('dblclick', () => {
        if (item.type === 'directory') {
            navigateTo(item.path);
        } else {
            openRenameModal(item);
        }
    });

    // Single click to select
    div.addEventListener('click', (e) => {
        if (!e.target.closest('.action-btn')) {
            div.classList.toggle('ring-2');
            if (div.classList.contains('ring-2')) {
                div.classList.add('selected', 'ring-indigo-500', 'bg-indigo-500/20');
            } else {
                div.classList.remove('selected', 'ring-indigo-500', 'bg-indigo-500/20');
            }
        }
    });

    // Action buttons
    const actionBtns = div.querySelectorAll('.action-btn');
    actionBtns.forEach((btn, index) => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (item.type === 'directory' && index === 0) {
                navigateTo(item.path);
            } else if (item.type === 'file' && index === 0) {
                openRenameModal(item);
            } else if (item.type === 'file' && index === 1) {
                deleteFile(item.path);
            }
        });
    });

    return div;
}

// Rename Functions
function openRenameModal(file) {
    currentRenameFile = file;
    const oldFileName = file.name;
    const newFileName = document.getElementById('newFileName');

    document.getElementById('oldFileName').textContent = oldFileName;
    newFileName.value = oldFileName;
    newFileName.focus();
    newFileName.select();

    document.getElementById('renameModal').classList.remove('hidden');
}

async function confirmRename() {
    const newName = document.getElementById('newFileName').value.trim();

    if (!newName) {
        showToast('Please enter a filename', 'warning');
        return;
    }

    if (newName === currentRenameFile.name) {
        showToast('New name is the same as current name', 'warning');
        return;
    }

    try {
        const result = await fetchAPI('/rename', 'POST', {
            old_path: currentRenameFile.path,
            new_name: newName
        });

        showToast('File renamed successfully', 'success');
        addToRecent(result.new_path, newName);
        document.getElementById('renameModal').classList.add('hidden');
        refreshCurrentDirectory();
    } catch (error) {
        // Check if error is about file not found
        if (error.message && error.message.includes('does not exist')) {
            showToast('File already deleted or no longer exists', 'error');
            document.getElementById('renameModal').classList.add('hidden');
            refreshCurrentDirectory();
        } else if (error.message && error.message.includes('already exists')) {
            showToast('A file with this name already exists', 'error');
        } else if (error.message && error.message.includes('Permission denied')) {
            showToast('Permission denied - cannot rename this file', 'error');
        } else {
            showToast('Failed to rename file: ' + (error.message || 'Unknown error'), 'error');
        }
    }
}

async function deleteFile(filePath) {
    if (!confirm('Are you sure you want to delete this file?')) {
        return;
    }

    try {
        await fetchAPI('/delete', 'POST', { path: filePath });
        showToast('File deleted successfully', 'success');
        refreshCurrentDirectory();
    } catch (error) {
        showToast('Failed to delete file', 'error');
    }
}

// Batch Rename
function openFileDialog() {
    console.log('openFileDialog called');
    try {
        // Switch to file browser view instead
        switchView('browser');
        showToast('Select files in File Browser, then use the batch rename options', 'info');
    } catch (error) {
        console.error('Error in openFileDialog:', error);
        showToast('Error: ' + error.message, 'error');
    }
}

function handleFileSelection(event) {
    console.log('File selection event triggered');
    const files = event.target.files;
    console.log('Selected files:', files.length);
    
    if (files.length === 0) {
        console.log('No files selected');
        showToast('No files selected', 'warning');
        return;
    }

    // Clear previous selections
    batchRenames = [];

    // Add selected files to batch
    for (let file of files) {
        const fileName = file.name;
        console.log('Adding file:', fileName);
        
        if (!batchRenames.find(r => r.oldName === fileName)) {
            batchRenames.push({
                path: file.webkitRelativePath || file.name,
                oldName: fileName,
                newName: fileName,
                file: file // Keep reference to the file object
            });
        }
    }

    if (batchRenames.length > 0) {
        console.log('Batch renames:', batchRenames);
        showToast(`${batchRenames.length} file(s) selected`, 'success');
        displayBatchList();
        switchView('batch');
    }
}

function selectFilesFromBrowser() {
    const selected = document.querySelectorAll('[data-path].selected');
    if (selected.length === 0) {
        showToast('Please select files to rename', 'warning');
        return;
    }

    selected.forEach(item => {
        const path = item.dataset.path;
        // Get the text content from the item more reliably
        const text = item.textContent.trim();
        const name = text.split('\n')[0] || text;

        if (!batchRenames.find(r => r.path === path)) {
            batchRenames.push({ path, oldName: name, newName: name });
        }
    });

    displayBatchList();
    switchView('batch');
}

function displayBatchList() {
    const batchList = document.getElementById('batchList');
    const batchItems = document.getElementById('batchItems');
    const uploadArea = document.getElementById('uploadArea');

    if (batchRenames.length === 0) {
        batchList.classList.add('hidden');
        uploadArea.classList.remove('hidden');
        return;
    }

    uploadArea.classList.add('hidden');
    batchList.classList.remove('hidden');
    batchItems.innerHTML = '';

    batchRenames.forEach((rename, index) => {
        const item = document.createElement('div');
        item.className = 'flex gap-3 items-start bg-slate-700/30 border border-slate-600 rounded-lg p-3';
        item.innerHTML = `
            <div class="flex-1 min-w-0">
                <div class="text-xs text-gray-500 mb-1">${escapeHtml(rename.oldName)}</div>
                <input type="text" class="w-full px-3 py-2 bg-slate-700/50 border border-indigo-500/30 rounded-lg text-gray-200 text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all" 
                       value="${escapeHtml(rename.newName)}" 
                       onchange="batchRenames[${index}].newName = this.value">
            </div>
            <button class="flex-shrink-0 w-9 h-9 flex items-center justify-center bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-colors" onclick="removeBatchItem(${index})">
                <i class="fas fa-trash text-sm"></i>
            </button>
        `;
        batchItems.appendChild(item);
    });
}

function removeBatchItem(index) {
    batchRenames.splice(index, 1);
    displayBatchList();
}

function clearBatchList() {
    if (confirm('Clear all batch renames?')) {
        batchRenames = [];
        displayBatchList();
    }
}

async function applyBatchRenames() {
    if (batchRenames.length === 0) {
        showToast('No files to rename', 'warning');
        return;
    }

    console.log('Applying batch renames:', batchRenames);

    // Check if these are files from file picker or from browser
    const isFromFilePicker = batchRenames.some(r => r.file);
    
    if (isFromFilePicker) {
        showToast('Files from file picker cannot be renamed directly. Please use the File Browser to select files from your system.', 'warning');
        return;
    }

    const renames = batchRenames.map(r => ({
        old_path: r.path,
        new_name: r.newName
    }));

    console.log('Sending renames:', renames);

    try {
        const result = await fetchAPI('/rename-batch', 'POST', { renames });
        console.log('Batch rename result:', result);

        if (result.successful && result.successful.length > 0) {
            showToast(`${result.successful.length} file(s) renamed successfully`, 'success');
            
            // Add successfully renamed files to recent files
            result.successful.forEach(item => {
                const origItem = batchRenames.find(r => r.path === item.old_path);
                if (origItem) {
                    addToRecent(item.old_path, item.new_name);
                    console.log('Added to recent:', item.new_name);
                }
            });
        }

        if (result.failed && result.failed.length > 0) {
            const failedNames = result.failed.map(f => f.item.old_path || 'Unknown').join(', ');
            showToast(`${result.failed.length} file(s) failed: ${result.failed[0].error}`, 'error');
        }

        batchRenames = [];
        displayBatchList();
        if (!isFromFilePicker) {
            refreshCurrentDirectory();
        }
    } catch (error) {
        console.error('Error applying batch renames:', error);
        showToast('Failed to apply batch renames: ' + error.message, 'error');
    }
}

// Recent Files
function addToRecent(path, name) {
    recentFiles = recentFiles.filter(f => f.path !== path);
    recentFiles.unshift({ path, name, date: new Date() });
    if (recentFiles.length > 20) {
        recentFiles.pop();
    }
}

function displayRecentFiles() {
    const recentList = document.getElementById('recentList');
    recentList.innerHTML = '';

    if (recentFiles.length === 0) {
        recentList.innerHTML = '<div class="flex flex-col items-center justify-center py-12"><i class="fas fa-inbox text-4xl text-gray-500 mb-3"></i><p class="text-gray-400">No recent files yet</p></div>';
        return;
    }

    recentFiles.forEach(file => {
        const item = document.createElement('div');
        item.className = 'flex items-center gap-4 bg-slate-800/40 border border-slate-700/50 hover:border-indigo-500/50 rounded-lg p-4 transition-all duration-200 hover:shadow-lg hover:shadow-indigo-500/10 cursor-pointer';
        const date = new Date(file.date).toLocaleDateString();
        item.innerHTML = `
            <div class="text-2xl text-indigo-400"><i class="fas fa-file"></i></div>
            <div class="flex-1 min-w-0">
                <div class="font-medium text-gray-200">${escapeHtml(file.name)}</div>
                <div class="text-sm text-gray-500 truncate">${escapeHtml(file.path)}</div>
            </div>
        `;
        item.addEventListener('click', () => openRenameModal({ name: file.name, path: file.path }));
        recentList.appendChild(item);
    });
}

// Utility Functions
async function loadDrives() {
    try {
        const data = await fetchAPI('/drives');
        const drivesList = document.getElementById('drives-list');
        drivesList.innerHTML = '';

        if (!data.drives || data.drives.length === 0) {
            drivesList.innerHTML = '<p class="text-xs text-gray-500 px-4 py-2">No drives found</p>';
            return;
        }

        data.drives.forEach(drive => {
            const btn = document.createElement('button');
            btn.className = 'drive-btn w-full flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-slate-700/50 text-gray-400 hover:text-gray-200 transition-colors text-sm text-left';
            const driveLabel = drive.drive || 'Home';
            btn.innerHTML = `<i class="fas fa-${drive.drive ? 'hdd' : 'home'}"></i> <span class="truncate">${driveLabel}</span>`;
            btn.title = drive.path;
            btn.addEventListener('click', () => navigateTo(drive.path));
            drivesList.appendChild(btn);
        });
    } catch (error) {
        console.error('Failed to load drives:', error);
        const drivesList = document.getElementById('drives-list');
        drivesList.innerHTML = '<p class="text-xs text-gray-500 px-4 py-2">Error loading drives</p>';
    }
}

function refreshCurrentDirectory() {
    if (currentPath) {
        navigateTo(currentPath);
    }
}

function filterFiles(e) {
    const searchTerm = e.target.value.toLowerCase();
    const items = document.querySelectorAll('[data-path]');

    items.forEach(item => {
        const name = item.textContent.toLowerCase();
        item.style.display = name.includes(searchTerm) ? '' : 'none';
    });
}

function toggleGridView() {
    const grid = document.getElementById('filesList');
    grid.classList.toggle('list-view');
}

function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    
    let bgColor = 'bg-slate-800 border-slate-700';
    let icon = 'fas fa-info-circle';
    
    if (type === 'success') {
        bgColor = 'bg-emerald-900/50 border-emerald-700/50';
        icon = 'fas fa-check-circle';
    } else if (type === 'error') {
        bgColor = 'bg-red-900/50 border-red-700/50';
        icon = 'fas fa-exclamation-circle';
    } else if (type === 'warning') {
        bgColor = 'bg-amber-900/50 border-amber-700/50';
        icon = 'fas fa-exclamation-triangle';
    }
    
    toast.className = `fixed bottom-6 right-6 max-w-sm p-4 rounded-lg shadow-2xl border z-[2000] flex items-center gap-3 ${bgColor}`;
    toast.innerHTML = `<i class="${icon} text-lg"></i><span>${message}</span>`;
    toast.classList.remove('hidden');

    setTimeout(() => {
        toast.classList.add('hidden');
    }, 3000);
}
