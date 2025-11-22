<?php

namespace App\Services;

use App\Models\Blog;
use App\Models\BlogView;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class BlogService
{
    /**
     * Get all blogs (for admin).
     *
     * @return \Illuminate\Database\Eloquent\Collection
     */
    public function getAllBlogs()
    {
        return Blog::orderBy('created_at', 'desc')->get();
    }

    /**
     * Get unseen blogs for a user.
     *
     * @param User $user
     * @return array
     */
    public function getUnseenBlogs(User $user): array
    {
        // Get all blog IDs that the user has viewed
        $viewedBlogIds = BlogView::where('user_id', $user->id)
            ->pluck('blog_id')
            ->toArray();

        // Get blogs that the user hasn't viewed
        $unseenBlogs = Blog::whereNotIn('id', $viewedBlogIds)
            ->orderBy('created_at', 'desc')
            ->get();

        return [
            'blogs' => $unseenBlogs,
            'unseen_count' => $unseenBlogs->count(),
        ];
    }

    /**
     * Create a new blog.
     *
     * @param array $data
     * @param UploadedFile|null $image
     * @return Blog
     */
    public function createBlog(array $data, ?UploadedFile $image = null): Blog
    {
        // Handle image upload
        if ($image) {
            $imagePath = $image->store('blogs', 'public');
            $data['image'] = $imagePath;
        }

        return Blog::create($data);
    }

    /**
     * Update a blog.
     *
     * @param Blog $blog
     * @param array $data
     * @param UploadedFile|null $image
     * @return Blog
     */
    public function updateBlog(Blog $blog, array $data, ?UploadedFile $image = null): Blog
    {
        // Handle image upload
        if ($image) {
            // Delete old image if exists
            if ($blog->image) {
                Storage::disk('public')->delete($blog->image);
            }
            $imagePath = $image->store('blogs', 'public');
            $data['image'] = $imagePath;
        }

        // Update the blog with the provided data
        $blog->fill($data);
        $blog->save();

        return $blog->fresh();
    }

    /**
     * Delete a blog.
     *
     * @param Blog $blog
     * @return bool
     */
    public function deleteBlog(Blog $blog): bool
    {
        // Delete associated image if exists
        if ($blog->image) {
            Storage::disk('public')->delete($blog->image);
        }

        return $blog->delete();
    }

    /**
     * Mark a blog as viewed by a user.
     *
     * @param Blog $blog
     * @param User $user
     * @return BlogView
     */
    public function markAsViewed(Blog $blog, User $user): BlogView
    {
        return BlogView::firstOrCreate([
            'user_id' => $user->id,
            'blog_id' => $blog->id,
        ]);
    }
}

