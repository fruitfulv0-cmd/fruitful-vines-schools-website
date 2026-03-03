import ProfileCard from "./ProfileCard";

const MANAGEMENT = [
    {
        name: "Mrs Titilayo Olukanni",
        role: "Head of School / Principal, FVC",
        img: "https://cdn.builder.io/api/v1/image/assets%2F3500d39385934ed98dbf189870fe2d8f%2Fc7026f8c88954050958e67316ffdf919?format=webp&width=800&height=1200",
    },
    {
        name: "Mr Oluwole Ikusanu",
        role: "Vice Principal, FVC",
        img: "https://cdn.builder.io/api/v1/image/assets%2F3500d39385934ed98dbf189870fe2d8f%2Ff24e756b5ed84da99b773156b787e715?format=webp&width=800&height=1200",
    },
    {
        name: "Mr Adegoke",
        role: "Vice Principal 2, FVC",
        img: "https://lh3.googleusercontent.com/aida-public/AB6AXuCuUwpBGFv4cT_af_qcfZBuAv0pYnaPDw5djAVfLL17sfRYRHi6blwqDXvU2gDKlBLWMKn09S5W7w83R1SndnSlnYBAMsC8IIWInoRnk8h2WHRguKN4bfegF3UuOX7FuuQpJXeka8PQjmT7IAki5TZT9XiX3KWumv4h2BbpMZSy2WhvYYbjRG3YmF6PX6V3WPQ4uY0KEZaN9Y4PgU95CTh68WjXtHUtoBEKQlJ0O5xLx4OXUNDdd67_J48Clamk4xQLF8_DHDJD3rSV",
    },
    {
        name: "Mrs Patrick",
        role: "Administrator, FVPS",
        img: "https://cdn.builder.io/api/v1/image/assets%2F3500d39385934ed98dbf189870fe2d8f%2F65008dd41e1f4a41b66d46bad9612b1e?format=webp&width=800&height=1200",
    },
    {
        name: "Mrs Adedigba",
        role: "Asst. Administrator, Love Estate",
        img: "https://lh3.googleusercontent.com/aida-public/AB6AXuCuUwpBGFv4cT_af_qcfZBuAv0pYnaPDw5djAVfLL17sfRYRHi6blwqDXvU2gDKlBLWMKn09S5W7w83R1SndnSlnYBAMsC8IIWInoRnk8h2WHRguKN4bfegF3UuOX7FuuQpJXeka8PQjmT7IAki5TZT9XiX3KWumv4h2BbpMZSy2WhvYYbjRG3YmF6PX6V3WPQ4uY0KEZaN9Y4PgU95CTh68WjXtHUtoBEKQlJ0O5xLx4OXUNDdd67_J48Clamk4xQLF8_DHDJD3rSV",
    },
];

export default function SchoolManagement() {
    return (
        <section className="py-20 bg-surface-light dark:bg-surface-dark">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col items-center text-center mb-12">
                    <h2 className="text-3xl md:text-4xl font-display font-bold text-text-light dark:text-text-dark mb-2">
                        School Management
                    </h2>
                    <div className="w-20 h-1 bg-secondary rounded-full" />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
                    {MANAGEMENT.map((m) => (
                        <ProfileCard key={m.name} name={m.name} role={m.role} img={m.img} aspectRatio="portrait" />
                    ))}
                </div>
            </div>
        </section>
    );
}
