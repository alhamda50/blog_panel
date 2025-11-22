// Check authentication on page load
if (!checkAuth()) {
    // Redirect will happen in checkAuth
}

// Get user info and display
const user = getUser();
if (user) {
    document.getElementById('userName').textContent = user.name;
}

// Load blogs on page load
document.addEventListener('DOMContentLoaded', function() {
    loadBlogs();
    
    // Reset form when modal is hidden (closed without saving)
    const modalElement = document.getElementById('createBlogModal');
    if (modalElement) {
        modalElement.addEventListener('hidden.bs.modal', function() {
            resetFormToCreate();
        });
    }
    
    // Make sure "Create New Blog" button resets the form
    const createButton = document.querySelector('[data-bs-target="#createBlogModal"]');
    if (createButton) {
        createButton.addEventListener('click', function() {
            resetFormToCreate();
        });
    }
});

// Load all blogs
async function loadBlogs() {
    try {
        const response = await apiRequest('/blogs');
        if (response && response.data) {
            displayBlogs(response.data);
        }
    } catch (error) {
        showError('Failed to load blogs: ' + error.message);
    }
}

// Display blogs
function displayBlogs(blogs) {
    const container = document.getElementById('blogsContainer');
    container.innerHTML = '';

    if (blogs.length === 0) {
        container.innerHTML = '<div class="col-12"><p class="text-center">No blogs found. Create your first blog!</p></div>';
        return;
    }

    blogs.forEach(blog => {
        const blogCard = createBlogCard(blog);
        container.appendChild(blogCard);
    });
}

// Create blog card element
function createBlogCard(blog) {
    const col = document.createElement('div');
    col.className = 'col-md-4 mb-4';

    const card = document.createElement('div');
    card.className = 'card blog-card h-100';

    let imageHtml = '';
    if (blog.image) {
        const imageUrl = `/storage/${blog.image}`;
        imageHtml = `<img src="${imageUrl}" class="card-img-top" alt="${blog.title}" style="height: 200px; object-fit: cover;">`;
    }

    card.innerHTML = `
        ${imageHtml}
        <div class="card-body">
            <h5 class="card-title">${escapeHtml(blog.title)}</h5>
            <p class="card-text">${escapeHtml(blog.content.substring(0, 100))}${blog.content.length > 100 ? '...' : ''}</p>
            <small class="text-muted">${new Date(blog.created_at).toLocaleDateString()}</small>
        </div>
        <div class="card-footer">
            <button class="btn btn-sm btn-primary me-2" onclick="editBlog(${blog.id})">Edit</button>
            <button class="btn btn-sm btn-danger" onclick="deleteBlog(${blog.id})">Delete</button>
        </div>
    `;

    col.appendChild(card);
    return col;
}

// Reset form to create mode
function resetFormToCreate() {
    document.getElementById('modalTitle').textContent = 'Create New Blog';
    document.getElementById('blogForm').reset();
    document.getElementById('blogId').value = '';
    document.getElementById('imagePreview').innerHTML = '';
    // Clear file input explicitly
    document.getElementById('image').value = '';
}

// Show create blog modal
function showCreateModal() {
    resetFormToCreate();
    new bootstrap.Modal(document.getElementById('createBlogModal')).show();
}

// Edit blog
async function editBlog(blogId) {
    try {
        const response = await apiRequest('/blogs');
        if (response && response.data) {
            const blog = response.data.find(b => b.id === blogId);
            if (blog) {
                document.getElementById('modalTitle').textContent = 'Edit Blog';
                document.getElementById('blogId').value = blog.id;
                document.getElementById('title').value = blog.title;
                document.getElementById('content').value = blog.content;
                
                // Clear the file input
                document.getElementById('image').value = '';
                
                const imagePreview = document.getElementById('imagePreview');
                if (blog.image) {
                    imagePreview.innerHTML = `
                        <img src="/storage/${blog.image}" class="img-thumbnail" style="max-width: 200px;">
                        <p class="text-muted mt-2"><small>Current image. Select a new image to replace it.</small></p>
                    `;
                } else {
                    imagePreview.innerHTML = '';
                }

                new bootstrap.Modal(document.getElementById('createBlogModal')).show();
            } else {
                showError('Blog not found');
            }
        }
    } catch (error) {
        showError('Failed to load blog: ' + error.message);
    }
}

// Delete blog
async function deleteBlog(blogId) {
    if (!confirm('Are you sure you want to delete this blog?')) {
        return;
    }

    try {
        await apiRequest(`/blogs/${blogId}`, {
            method: 'DELETE',
        });
        showSuccess('Blog deleted successfully');
        loadBlogs();
    } catch (error) {
        showError('Failed to delete blog: ' + error.message);
    }
}

// Handle blog form submission
document.getElementById('blogForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const blogId = document.getElementById('blogId').value;
    const title = document.getElementById('title').value.trim();
    const content = document.getElementById('content').value.trim();
    
    // Validate required fields
    if (!title || !content) {
        showError('Title and content are required');
        return;
    }

    const formData = new FormData();
    formData.append('title', title);
    formData.append('content', content);
    
    const imageFile = document.getElementById('image').files[0];
    if (imageFile) {
        formData.append('image', imageFile);
    }

    try {
        const token = getToken();
        let url, method;
        
        if (blogId) {
            // For updates, use POST directly (route accepts both PUT and POST)
            url = `/api/blogs/${blogId}`;
            method = 'POST';
        } else {
            url = '/api/blogs';
            method = 'POST';
        }

        // Debug: Log what we're sending
        console.log('Sending request:', {
            method,
            url,
            title,
            content,
            hasImage: !!imageFile,
            blogId
        });
        
        // Debug: Log FormData contents
        console.log('FormData contents:');
        for (let pair of formData.entries()) {
            console.log(pair[0] + ': ' + (pair[1] instanceof File ? pair[1].name : pair[1]));
        }

        const response = await fetch(url, {
            method: method,
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json',
                // Don't set Content-Type for FormData - browser will set it with boundary
            },
            body: formData,
        });

        const data = await response.json();

        // Debug: Log response
        console.log('Response:', data);

        if (!response.ok) {
            // Handle validation errors
            if (data.errors) {
                const errorMessages = Object.values(data.errors).flat().join(', ');
                throw new Error(errorMessages || data.message || 'Validation failed');
            }
            throw new Error(data.message || 'Request failed');
        }

        showSuccess(blogId ? 'Blog updated successfully' : 'Blog created successfully');
        
        // Close modal
        const modalElement = document.getElementById('createBlogModal');
        const modal = bootstrap.Modal.getInstance(modalElement);
        if (modal) {
            modal.hide();
        }
        
        // Reset form and clear image preview after modal is hidden
        setTimeout(() => {
            document.getElementById('blogForm').reset();
            document.getElementById('blogId').value = '';
            document.getElementById('imagePreview').innerHTML = '';
            document.getElementById('modalTitle').textContent = 'Create New Blog';
        }, 300);
        
        // Reload blogs
        loadBlogs();
    } catch (error) {
        showError('Failed to save blog: ' + error.message);
        console.error('Error details:', error);
    }
});

// Utility functions
function showError(message) {
    const alert = document.getElementById('errorAlert');
    alert.textContent = message;
    alert.classList.remove('d-none');
    setTimeout(() => alert.classList.add('d-none'), 5000);
}

function showSuccess(message) {
    const alert = document.getElementById('successAlert');
    alert.textContent = message;
    alert.classList.remove('d-none');
    setTimeout(() => alert.classList.add('d-none'), 5000);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

