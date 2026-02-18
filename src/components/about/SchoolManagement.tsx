import ProfileCard from "./ProfileCard";

const MANAGEMENT = [
    {
        name: "Mrs Titilayo Olukanni",
        role: "Head of School / Principal, PVC",
        img: "https://lh3.googleusercontent.com/aida-public/AB6AXuAw_flprKFs2HLW_hZiHvFHFZX7WWbfJDx8zhcgcHR_8M2JD3ywuzFZ_dAhU6otPzX93Zdh-IC0vKxTh-cGtJ-5vptDUTLA8AcfipzillJmRBjNletWHelw0pQX79iGvdz3C8_12fJW44P2T8gd_9PBOkBn_zZeMpzkXUCYZ7S23rOryIkTG13yzrKs6cT8Sk1DBcwVeNGVLHM6ueox1xHVjyc4DN3cvq8zWr3C8ahaWao4DmMovsiSgwBy5SS80H-Io0e_KIA58tcj",
    },
    {
        name: "Mr Oluwole Ikusanu",
        role: "Vice Principal, PVC",
        img: "https://lh3.googleusercontent.com/aida-public/AB6AXuBM9RTYX9jbssbhfn_xA1yNJ5nXFRqqSQfXPqwdq_ZZQt9hCb947a_sbS-5AQlGfw6p5QvOv8-ZhneNPLyT12vgqxrcbJJxHpIp4fSr7v95_KPPjhmRWKPN2sDaGmN7-c6EJbJ8seWn7Pzus8HYxf56PhWjd_B3YmyEARBTulQ9K3digtq82sfvtFFKcqE_xdtMBggxc0CsjUm3xQpPodZ-9Z7PbbJwAUOxTVxOFHTFp4fCq_tszHNmU5i6rt497dE0smVuevoDoZ7q",
    },
    {
        name: "Mr Adegoke",
        role: "Vice Principal 2",
        img: "https://lh3.googleusercontent.com/aida-public/AB6AXuCuUwpBGFv4cT_af_qcfZBuAv0pYnaPDw5djAVfLL17sfRYRHi6blwqDXvU2gDKlBLWMKn09S5W7w83R1SndnSlnYBAMsC8IIWInoRnk8h2WHRguKN4bfegF3UuOX7FuuQpJXeka8PQjmT7IAki5TZT9XiX3KWumv4h2BbpMZSy2WhvYYbjRG3YmF6PX6V3WPQ4uY0KEZaN9Y4PgU95CTh68WjXtHUtoBEKQlJ0O5xLx4OXUNDdd67_J48Clamk4xQLF8_DHDJD3rSV",
    },
    {
        name: "Mrs Patrick",
        role: "Administrator, FVPS",
        img: "https://lh3.googleusercontent.com/aida-public/AB6AXuBGCqQjacPnUXrSgm82Uohh6PvB0nXym7QFvZa6iyvs0-BIMNPVHPxUy0vqRQODdeLcTEMCJYvIXpOxjvSyjm5qq-svCqbtnzPMgH3b4xY2DInqX1iqaasKILJksn3ZWQuHGwqsUBey67EdYNIUiod5_KrB9U68uaaZ324-pdbKB9senpvP1xJRt5EmLABcnr0x7j3_YxHxbLVoLPo3plT0bWwaEOhtEZeZtDEVgUxqJ55Xa-FUjoq2K7yypsKqVe2dki8mEY7f2O8Q",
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
