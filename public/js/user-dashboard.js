// Check authentication on page load
if (!checkAuth()) {
    // Redirect will happen in checkAuth
}

// Get user info and display
const user = getUser();
if (user) {
    document.getElementById('userName').textContent = user.name;
}

// Load unseen blogs on page load
document.addEventListener('DOMContentLoaded', function() {
    loadUnseenBlogs();
});

// Load unseen blogs
async function loadUnseenBlogs() {
    try {
        const response = await apiRequest('/blogs/unseen');
        if (response && response.data) {
            displayBlogs(response.data.blogs);
            document.getElementById('unseenCount').textContent = response.data.unseen_count;
            
            if (response.data.blogs.length === 0) {
                document.getElementById('noBlogsMessage').classList.remove('d-none');
            } else {
                document.getElementById('noBlogsMessage').classList.add('d-none');
            }
        }
    } catch (error) {
        showError('Failed to load blogs: ' + error.message);
    }
}

// Display blogs
function displayBlogs(blogs) {
    const container = document.getElementById('blogsContainer');
    container.innerHTML = '';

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
    card.className = 'card blog-card h-100 position-relative';
    card.onclick = () => viewBlog(blog.id);

    let imageHtml = '';
    if (blog.image) {
        const imageUrl = `/storage/${blog.image}`;
        imageHtml = `<img src="${imageUrl}" class="card-img-top" alt="${blog.title}" style="height: 200px; object-fit: cover;">`;
    }

    card.innerHTML = `
        <span class="badge bg-primary unseen-badge">New</span>
        ${imageHtml}
        <div class="card-body">
            <h5 class="card-title">${escapeHtml(blog.title)}</h5>
            <p class="card-text">${escapeHtml(blog.content.substring(0, 100))}${blog.content.length > 100 ? '...' : ''}</p>
            <small class="text-muted">${new Date(blog.created_at).toLocaleDateString()}</small>
        </div>
    `;

    col.appendChild(card);
    return col;
}

// View blog and mark as viewed
async function viewBlog(blogId) {
    try {
        // First, get the blog details from unseen blogs before marking as viewed
        const unseenResponse = await apiRequest('/blogs/unseen');
        if (!unseenResponse || !unseenResponse.data) {
            showError('Failed to load blog details');
            return;
        }

        const blog = unseenResponse.data.blogs.find(b => b.id === blogId);
        if (!blog) {
            showError('Blog not found');
            return;
        }

        // Show the modal first
        showBlogModal(blog);

        // Then mark as viewed
        try {
            await apiRequest(`/blogs/${blogId}/view`, {
                method: 'POST',
            });
            
            // Reload blogs after a short delay to update the list
            setTimeout(() => {
                loadUnseenBlogs();
            }, 500);
        } catch (viewError) {
            console.error('Failed to mark as viewed:', viewError);
            // Still show the blog even if marking as viewed fails
        }
    } catch (error) {
        showError('Failed to view blog: ' + error.message);
    }
}

// Show blog in modal
function showBlogModal(blog) {
    document.getElementById('blogModalTitle').textContent = blog.title;
    
    // Display content with proper line breaks
    const contentElement = document.getElementById('blogModalContent');
    // Escape HTML first, then replace newlines with <br>
    const escapedContent = escapeHtml(blog.content);
    contentElement.innerHTML = escapedContent.replace(/\n/g, '<br>');
    
    const imageElement = document.getElementById('blogModalImage');
    if (blog.image) {
        imageElement.src = `/storage/${blog.image}`;
        imageElement.alt = blog.title;
        imageElement.classList.remove('d-none');
    } else {
        imageElement.classList.add('d-none');
    }

    const modal = new bootstrap.Modal(document.getElementById('blogViewModal'));
    modal.show();
}

// Utility functions
function showError(message) {
    const alert = document.getElementById('errorAlert');
    alert.textContent = message;
    alert.classList.remove('d-none');
    setTimeout(() => alert.classList.add('d-none'), 5000);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

