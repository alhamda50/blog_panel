<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreBlogRequest;
use App\Http\Requests\UpdateBlogRequest;
use App\Models\Blog;
use App\Services\BlogService;
use Illuminate\Http\JsonResponse;

class BlogController extends Controller
{
    /**
     * @var BlogService
     */
    protected $blogService;

    /**
     * BlogController constructor.
     *
     * @param BlogService $blogService
     */
    public function __construct(BlogService $blogService)
    {
        $this->blogService = $blogService;
    }

    /**
     * Get all blogs (Admin only).
     *
     * @return JsonResponse
     */
    public function index(): JsonResponse
    {
        $blogs = $this->blogService->getAllBlogs();

        return response()->json([
            'message' => 'Blogs retrieved successfully',
            'data' => $blogs,
        ]);
    }

    /**
     * Create a new blog (Admin only).
     *
     * @param StoreBlogRequest $request
     * @return JsonResponse
     */
    public function store(StoreBlogRequest $request): JsonResponse
    {
        try {
            $blog = $this->blogService->createBlog(
                $request->only(['title', 'content']),
                $request->file('image')
            );

            return response()->json([
                'message' => 'Blog created successfully',
                'data' => $blog,
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to create blog',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Update a blog (Admin only).
     *
     * @param UpdateBlogRequest $request
     * @param Blog $blog
     * @return JsonResponse
     */
    public function update(UpdateBlogRequest $request, Blog $blog): JsonResponse
    {
        try {
            // Debug: Log what we're receiving
            \Log::info('Update request received', [
                'method' => $request->method(),
                'all_data' => $request->all(),
                'has_title' => $request->has('title'),
                'has_content' => $request->has('content'),
                'title_value' => $request->input('title'),
                'content_value' => $request->input('content'),
                'has_image' => $request->hasFile('image'),
            ]);

            // Get validated data - this will only include fields that passed validation
            $validated = $request->validated();
            
            // Prepare data for update (exclude image from data array as it's handled separately)
            $data = [
                'title' => $validated['title'],
                'content' => $validated['content'],
            ];

            $updatedBlog = $this->blogService->updateBlog(
                $blog,
                $data,
                $request->file('image')
            );

            return response()->json([
                'message' => 'Blog updated successfully',
                'data' => $updatedBlog,
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            \Log::error('Validation error', [
                'errors' => $e->errors(),
                'request_data' => $request->all(),
            ]);
            
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            \Log::error('Blog update error: ' . $e->getMessage(), [
                'exception' => $e,
                'request_data' => $request->all(),
            ]);
            
            return response()->json([
                'message' => 'Failed to update blog',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Delete a blog (Admin only).
     *
     * @param Blog $blog
     * @return JsonResponse
     */
    public function destroy(Blog $blog): JsonResponse
    {
        try {
            $this->blogService->deleteBlog($blog);

            return response()->json([
                'message' => 'Blog deleted successfully',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to delete blog',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get unseen blogs for authenticated user.
     *
     * @return JsonResponse
     */
    public function getUnseen(): JsonResponse
    {
        $result = $this->blogService->getUnseenBlogs(auth()->user());

        return response()->json([
            'message' => 'Unseen blogs retrieved successfully',
            'data' => $result,
        ]);
    }

    /**
     * Mark a blog as viewed.
     *
     * @param Blog $blog
     * @return JsonResponse
     */
    public function markAsViewed(Blog $blog): JsonResponse
    {
        try {
            $this->blogService->markAsViewed($blog, auth()->user());

            return response()->json([
                'message' => 'Blog marked as viewed',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to mark blog as viewed',
                'error' => $e->getMessage(),
            ], 500);
        }
    }
}
