import Image from "next/image";
import Link from "next/link";

const POSTS = [
    {
        title: "Environmental Education Programme",
        img: "https://lh3.googleusercontent.com/aida-public/AB6AXuChY8nxf_q00H7oc86ngWlwdSxh70J1o81j_3sWEQWVi6htTojBrINCU1vUTOZ1HBmEvWYLK3XX_4FBCRTGc9JM6U2TsDw0oaXkLLkic-cBrlgmvm2IEusnYOv-10RrlCFBT7YjhzXUXoYdLJZe7SXwmXMeNeEQMeE26g0h_-k8c7rWGxNfepqYc5Tg46BdxlBnOgkFsMd-1s3K30saGSrtLqa9G8bsiPU81pM0BFTzwRKzUBfWGnyX-W0u8CRqKTSeuMcBRadYRSGM",
        bgClass: "bg-green-50 dark:bg-green-900/20",
    },
    {
        title: "Fruitful Vines Entrance Examination",
        img: "https://lh3.googleusercontent.com/aida-public/AB6AXuAa-Nbiaq0xhVpGvFV4edyEOgUxAu2d5HFjB20nBLZLnvNhA-y_MhyUFr5m9HxlxKsgsmAU0nZkZEfXdf3gRKCWq-ke1iA46caQaEf6N9oeRIaIuj0afT6eQH9-xvu5aoET3kR0RYBnbelkx5vPvyPVBjlsJGP_9_Kx6smR5lJdd9JH4VnsYXOPsOS8RBiariW5goVx8FROwLEGKgR959usn3hDqq-LGIXYCiZCWFimsmOMM9HlFLt6dgZEdOmBzLVfDDB7mlrCUudz",
        bgClass: "bg-blue-50 dark:bg-blue-900/20",
    },
    {
        title: "BECE Result",
        img: "https://lh3.googleusercontent.com/aida-public/AB6AXuCE_3xe0I1_NV1CnHEYvqp7dON5beoTQ_w2XZx-FruKB9IoWGAeq2My-44kvJZT9HpDLFOn4TaFqhCTAbnAc4TNyeO1wnyHO7L0sEWBEyGgW3m154HCKcRM1JHdKvoEJniICPWXeZTSqg_WUXFAxUSAkG0PxsmhCClmCW4I8u3Z07bvw1pfjNRSY-Z0M1tcel9CvtpEoPLEuQ4QpdqFT_8abQM7KY7eIl8yJQeuJgHIerkh09fKJ8GKsKtec7EzLvf2JASlDp9FTMIj",
        bgClass: "bg-yellow-50 dark:bg-yellow-900/20",
    },
];

export default function BlogPostsSection() {
    return (
        <section className="py-20 bg-background-light dark:bg-background-dark">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12">
                    <h2 className="text-3xl md:text-4xl font-display font-bold text-text-light dark:text-text-dark mb-2">
                        Latest Blog Posts
                    </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {POSTS.map((post) => (
                        <div
                            key={post.title}
                            className="bg-surface-light dark:bg-surface-dark rounded-2xl shadow-lg overflow-hidden flex flex-col hover:shadow-xl transition-shadow duration-300"
                        >
                            <div className="h-48 overflow-hidden relative">
                                <Image
                                    src={post.img}
                                    alt={post.title}
                                    fill
                                    className="object-cover hover:scale-105 transition-transform duration-500"
                                    unoptimized
                                />
                            </div>
                            <div className={`p-6 flex-1 flex flex-col ${post.bgClass}`}>
                                <h3 className="font-bold text-lg mb-4 text-text-light dark:text-text-dark">
                                    {post.title}
                                </h3>
                                <div className="mt-auto">
                                    <Link
                                        href="/blog"
                                        className="inline-block bg-brand-blue hover:bg-blue-700 text-white text-xs font-bold py-2 px-4 rounded transition-colors"
                                    >
                                        Read More
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
