import ProfileCard from "./ProfileCard";

const BOARD_MEMBERS = [
    {
        name: "Prof Olatunji Adeoti",
        role: "Chairman",
        img: "https://cdn.builder.io/api/v1/image/assets%2F3500d39385934ed98dbf189870fe2d8f%2Fe86b85494a1840039dbcab9de9783dc8?format=webp&width=800&height=1200",
    },
    {
        name: "Prof (Mrs) Adetola Adeoti",
        role: "Member",
        img: "https://cdn.builder.io/api/v1/image/assets%2F3500d39385934ed98dbf189870fe2d8f%2Ff9a333f6b2954edbb3e576ff404ffa18?format=webp&width=800&height=1200",
    },
    {
        name: "Prof Isiah Ademola",
        role: "Member",
        img: "https://cdn.builder.io/api/v1/image/assets%2F3500d39385934ed98dbf189870fe2d8f%2Ffe9dd24792a74b63842d2c3f987c1def?format=webp&width=800&height=1200",
    },
    {
        name: "Dr. Mike Okeniyi",
        role: "Member",
        img: "https://lh3.googleusercontent.com/aida-public/AB6AXuCuUwpBGFv4cT_af_qcfZBuAv0pYnaPDw5djAVfLL17sfRYRHi6blwqDXvU2gDKlBLWMKn09S5W7w83R1SndnSlnYBAMsC8IIWInoRnk8h2WHRguKN4bfegF3UuOX7FuuQpJXeka8PQjmT7IAki5TZT9XiX3KWumv4h2BbpMZSy2WhvYYbjRG3YmF6PX6V3WPQ4uY0KEZaN9Y4PgU95CTh68WjXtHUtoBEKQlJ0O5xLx4OXUNDdd67_J48Clamk4xQLF8_DHDJD3rSV",
    },
    {
        name: "Mrs. Titilayo Olukani",
        role: "Secretary",
        img: "https://cdn.builder.io/api/v1/image/assets%2F3500d39385934ed98dbf189870fe2d8f%2Fc7026f8c88954050958e67316ffdf919?format=webp&width=800&height=1200",
    },
];

export default function GoverningBoard() {
    return (
        <section className="py-20 bg-surface-light dark:bg-surface-dark">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col items-center text-center mb-12">
                    <h2 className="text-3xl md:text-4xl font-display font-bold text-text-light dark:text-text-dark mb-2">
                        Governing Board
                    </h2>
                    <div className="w-20 h-1 bg-secondary rounded-full" />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
                    {BOARD_MEMBERS.map((m) => (
                        <ProfileCard key={m.name} name={m.name} role={m.role} img={m.img} aspectRatio="square" />
                    ))}
                </div>
            </div>
        </section>
    );
}
