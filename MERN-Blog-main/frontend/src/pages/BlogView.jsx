import React, { useEffect, useState } from 'react'
import {
    Breadcrumb,
    // BreadcrumbEllipsis,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Link, useParams, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Bookmark, Heart, MessageSquare, Share2 } from 'lucide-react'
import CommentBox from '@/components/CommentBox'
import axios from 'axios'
import { FaHeart, FaRegHeart } from 'react-icons/fa6'
import { setBlog } from '@/redux/blogSlice'
import { setUser } from '@/redux/authSlice'
import { toast } from 'sonner'

const BlogView = () => {
    const params = useParams();
    const navigate = useNavigate();
    const blogId = params.blogId;
    const { blog } = useSelector(store => store.blog);
    const { user } = useSelector(store => store.auth);
    const [loading, setLoading] = useState(true);
    const [selectedBlog, setSelectedBlog] = useState(null);
    const [blogLike, setBlogLike] = useState(0);
    const { comment } = useSelector(store => store.comment);
    const [liked, setLiked] = useState(false);
    const dispatch = useDispatch();

    useEffect(() => {
        const fetchBlogDetails = async () => {
            try {
                setLoading(true);
                // First try to find the blog in the Redux store
                const blogFromStore = blog.find(b => b._id === blogId);
                
                if (blogFromStore) {
                    setSelectedBlog(blogFromStore);
                    setBlogLike(blogFromStore.likes.length);
                    setLiked(blogFromStore.likes.includes(user?._id) || false);
                } else {
                    // If not in store, fetch from API
                    const response = await axios.get(`/api/v1/blog/${blogId}`, { withCredentials: true });
                    if (response.data.success && response.data.blog) {
                        setSelectedBlog(response.data.blog);
                        setBlogLike(response.data.blog.likes.length);
                        setLiked(response.data.blog.likes.includes(user?._id) || false);
                    } else {
                        toast.error("Blog not found");
                        navigate('/blogs');
                    }
                }
            } catch (error) {
                console.error("Error fetching blog:", error);
                toast.error("Failed to load blog");
            } finally {
                setLoading(false);
            }
        };

        fetchBlogDetails();
        window.scrollTo(0, 0);
    }, [blogId, blog, user, navigate]);

    const likeOrDislikeHandler = async () => {
        if (!selectedBlog) return;
        
        try {
            const action = liked ? 'dislike' : 'like';
            const res = await axios.get(`/api/v1/blog/${selectedBlog._id}/${action}`, { withCredentials: true });
            
            if (res.data.success) {
                const updatedLikes = liked ? blogLike - 1 : blogLike + 1;
                setBlogLike(updatedLikes);
                setLiked(!liked);

                // Update blog in Redux store
                const updatedBlogData = blog.map(p =>
                    p._id === selectedBlog._id ? {
                        ...p,
                        likes: liked ? p.likes.filter(id => id !== user._id) : [...p.likes, user._id]
                    } : p
                );
                toast.success(res.data.message);
                dispatch(setBlog(updatedBlogData));
            }
        } catch (error) {
            console.log(error);
            toast.error(error.response?.data?.message || "Error processing request");
        }
    }

    const changeTimeFormat = (isoDate) => {
        const date = new Date(isoDate);
        const options = { day: 'numeric', month: 'long', year: 'numeric' };
        const formattedDate = date.toLocaleDateString('en-GB', options);
        return formattedDate;
    };

    const handleShare = (blogId) => {
        const blogUrl = `${window.location.origin}/blogs/${blogId}`;
      
        if (navigator.share) {
            navigator
                .share({
                    title: selectedBlog?.title || 'Check out this blog!',
                    text: selectedBlog?.subtitle || 'Read this amazing blog post.',
                    url: blogUrl,
                })
                .then(() => console.log('Shared successfully'))
                .catch((err) => console.error('Error sharing:', err));
        } else {
            // fallback: copy to clipboard
            navigator.clipboard.writeText(blogUrl).then(() => {
                toast.success('Blog link copied to clipboard!');
            });
        }
    };
    return (
        <div className='pt-14'>
            <div className='max-w-6xl mx-auto p-10'>
                {loading ? (
                    <div className="flex justify-center items-center min-h-[60vh]">
                        <p className="text-lg">Loading blog...</p>
                    </div>
                ) : !selectedBlog ? (
                    <div className="flex flex-col justify-center items-center min-h-[60vh]">
                        <p className="text-lg mb-4">Blog not found</p>
                        <Button onClick={() => navigate('/blogs')}>
                            Back to Blogs
                        </Button>
                    </div>
                ) : (
                    <>
                        <Breadcrumb>
                            <BreadcrumbList>
                                <BreadcrumbItem>
                                    <Link to={'/'}><BreadcrumbLink>Home</BreadcrumbLink></Link>
                                </BreadcrumbItem>
                                <BreadcrumbSeparator />
                                <BreadcrumbItem>
                                    <Link to={'/blogs'}><BreadcrumbLink>Blogs</BreadcrumbLink></Link>
                                </BreadcrumbItem>
                                <BreadcrumbSeparator />
                                <BreadcrumbItem>
                                    <BreadcrumbPage>{selectedBlog.title}</BreadcrumbPage>
                                </BreadcrumbItem>
                            </BreadcrumbList>
                        </Breadcrumb>
                        {/* Blog Header */}
                        <div className="my-8">
                            <h1 className="text-4xl font-bold tracking-tight mb-4">{selectedBlog.title}</h1>
                            <div className="flex items-center justify-between flex-wrap gap-4">
                                <div className="flex items-center space-x-4">
                                    <Avatar>
                                        <AvatarImage src={selectedBlog.author?.photoUrl} alt="Author" />
                                        <AvatarFallback>{selectedBlog.author?.firstName?.charAt(0)}{selectedBlog.author?.lastName?.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="font-medium">{selectedBlog.author?.firstName} {selectedBlog.author?.lastName}</p>
                                        <p className="text-sm text-muted-foreground">{selectedBlog.author?.occupation || 'Writer'}</p>
                                    </div>
                                </div>
                                <div className="text-sm text-muted-foreground">Published on {changeTimeFormat(selectedBlog.createdAt)} • 8 min read</div>
                            </div>
                        </div>

                        {/* Featured Image */}
                        <div className="mb-8 rounded-lg overflow-hidden">
                            <img
                                src={selectedBlog?.thumbnail}
                                alt={selectedBlog.title}
                                width={1000}
                                height={500}
                                className="w-full object-cover"
                            />
                            <p className="text-sm text-muted-foreground mt-2 italic">{selectedBlog.subtitle}</p>
                        </div>

                        <p className='' dangerouslySetInnerHTML={{ __html: selectedBlog.description }} />
                        
                        <div className='mt-10'>
                            <div className='flex items-center gap-4'>
                            <div className='flex items-center gap-2 cursor-pointer' onClick={likeOrDislikeHandler}>
                                {liked ? <FaHeart className='text-red-500 text-xl' /> : <FaRegHeart className='text-xl' />}
                                <span>{blogLike}</span>
                            </div>
                            <div className='flex items-center gap-2'>
                                <MessageSquare className='cursor-pointer' />
                                <span>{comment?.length || 0}</span>
                            </div>
                            <div className='flex items-center gap-2 cursor-pointer' onClick={() => handleShare(selectedBlog._id)}>
                                <Share2 />
                                <span>Share</span>
                            </div>
                            {user?._id === selectedBlog.author?._id && (
                                <Link to={`/edit-blog/${selectedBlog._id}`}>
                                    <Button variant="outline">Edit</Button>
                                </Link>
                            )}
                            </div>
                            <div className='mt-10'>
                                <h2 className='text-2xl font-bold mb-4'>Comments</h2>
                                <CommentBox blogId={selectedBlog._id} />
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}

export default BlogView
