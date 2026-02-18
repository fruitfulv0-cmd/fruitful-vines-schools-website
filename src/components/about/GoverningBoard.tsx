import ProfileCard from "./ProfileCard";

const BOARD_MEMBERS = [
    {
        name: "Prof Olatunji Adeoti",
        role: "Chairman",
        img: "https://lh3.googleusercontent.com/aida-public/AB6AXuADiLhsPwW91IZeZOmBsRKa0rgMAi6GNMNo3hFAmG1XCGFdVWizmPr5BtCs1O9bQ1baeLQOxvmG8LE9W19nLK-OvAcGKsmbJyraei-UetyXw5O4691gBk6QCbMxS3kO64UFV4I_w9CPDn76tTa6vqqM7g1fYpP-Dw-f8mdIZu9zaAlFMuUK1fJCBdDhYroT7vDmSYyQ0FRCx9_cvNj8__YScuv1z8vOXtEVlRUPmrw9dvwhVCI-jZsy6QiItfSRM1-Hg8qmWWu-oDy4",
    },
    {
        name: "Prof (Mrs) Adetola Adeoti",
        role: "Member",
        img: "https://lh3.googleusercontent.com/aida-public/AB6AXuBM9RTYX9jbssbhfn_xA1yNJ5nXFRqqSQfXPqwdq_ZZQt9hCb947a_sbS-5AQlGfw6p5QvOv8-ZhneNPLyT12vgqxrcbJJxHpIp4fSr7v95_KPPjhmRWKPN2sDaGmN7-c6EJbJ8seWn7Pzus8HYxf56PhWjd_B3YmyEARBTulQ9K3digtq82sfvtFFKcqE_xdtMBggxc0CsjUm3xQpPodZ-9Z7PbbJwAUOxTVxOFHTFp4fCq_tszHNmU5i6rt497dE0smVuevoDoZ7q",
    },
    {
        name: "Prof Isiah Ademola",
        role: "Member",
        img: "https://lh3.googleusercontent.com/aida-public/AB6AXuBGCqQjacPnUXrSgm82Uohh6PvB0nXym7QFvZa6iyvs0-BIMNPVHPxUy0vqRQODdeLcTEMCJYvIXpOxjvSyjm5qq-svCqbtnzPMgH3b4xY2DInqX1iqaasKILJksn3ZWQuHGwqsUBey67EdYNIUiod5_KrB9U68uaaZ324-pdbKB9senpvP1xJRt5EmLABcnr0x7j3_YxHxbLVoLPo3plT0bWwaEOhtEZeZtDEVgUxqJ55Xa-FUjoq2K7yypsKqVe2dki8mEY7f2O8Q",
    },
    {
        name: "Dr. Mike Okeniyi",
        role: "Member",
        img: "https://lh3.googleusercontent.com/aida-public/AB6AXuCuUwpBGFv4cT_af_qcfZBuAv0pYnaPDw5djAVfLL17sfRYRHi6blwqDXvU2gDKlBLWMKn09S5W7w83R1SndnSlnYBAMsC8IIWInoRnk8h2WHRguKN4bfegF3UuOX7FuuQpJXeka8PQjmT7IAki5TZT9XiX3KWumv4h2BbpMZSy2WhvYYbjRG3YmF6PX6V3WPQ4uY0KEZaN9Y4PgU95CTh68WjXtHUtoBEKQlJ0O5xLx4OXUNDdd67_J48Clamk4xQLF8_DHDJD3rSV",
    },
    {
        name: "Mrs. Titilayo Olukani",
        role: "Secretary",
        img: "https://lh3.googleusercontent.com/aida-public/AB6AXuBGCqQjacPnUXrSgm82Uohh6PvB0nXym7QFvZa6iyvs0-BIMNPVHPxUy0vqRQODdeLcTEMCJYvIXpOxjvSyjm5qq-svCqbtnzPMgH3b4xY2DInqX1iqaasKILJksn3ZWQuHGwqsUBey67EdYNIUiod5_KrB9U68uaaZ324-pdbKB9senpvP1xJRt5EmLABcnr0x7j3_YxHxbLVoLPo3plT0bWwaEOhtEZeZtDEVgUxqJ55Xa-FUjoq2K7yypsKqVe2dki8mEY7f2O8Q",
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
