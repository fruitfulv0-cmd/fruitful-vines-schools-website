"use client";

import { useState } from "react";
import Image from "next/image";

const SCHOOLS = [
    {
        id: "creche",
        name: "Crèche",
        icon: "child_care",
        color: "bg-brand-blue",
        textColor: "text-brand-blue",
        img: "https://lh3.googleusercontent.com/aida-public/AB6AXuDMe6wvHyI9QpsCFcPwC-BNZyTNOGD3PmteAe-q8DjIyfqNTyGwvQ8cORv-uRHhWTtrYrxZsodhWOCdF3xSp1n9mOtvK8_DDT2UY0ZUr2hrhXNRuUFFQhB4WYpAetO56s_TWRqjhJI_SOqiyL-r8B4Z7Uyd6Nxha1ip1ngIzGG_dLCpyocHhENMPGLjnPKMaacrBL5YW0CfDt1YIhWOKqDjiaB8FDuIa95-3Auk7bSAHPvvHPerMd-H_LxR0bteoI8IcGvoyxMOqDJJ",
        desc: "We give each child special care with utmost attention, providing a home away from home experience.",
        checks: [
            "Fun and educational activities in our daily plan",
            "Quality services since 2014",
        ],
    },
    {
        id: "nursery",
        name: "Nursery",
        icon: "toys",
        color: "bg-brand-green",
        textColor: "text-brand-green",
        img: "https://lh3.googleusercontent.com/aida-public/AB6AXuApzR56tyQgw346MRxmSyinPV3KRXJGW1Cfz3vDdOhq7wJeX7DZ7FtfcNsUID7zYZ2kI3QYoPEf6lGexxowb1GiPJ8QbkBxHHbUNdoDTNnUBZ9KEwk0EKg_XkP2Dni3U1yP6_AOzYi-EPghSZJcIBEDT4B7IvyxXofjSTLqc21roGCoqKdjdqY1GO5aoWWnYKFIaeXXBZeHHnEylKIHSo6h23dXIPX8cXkoIIhGkPfRefVvV10kgHY5ShTlOd7nFMOu-kH7ZccOM7Cx",
        desc: "Our Nursery enables a smooth transition from home to school by employing play-way methods.",
        checks: [
            "Play-way method of teaching",
            "Safe and conducive environment",
        ],
    },
    {
        id: "primary",
        name: "Primary",
        icon: "backpack",
        color: "bg-brand-red",
        textColor: "text-brand-red",
        img: "https://lh3.googleusercontent.com/aida-public/AB6AXuBRHq2EwAPCbrQhsGM3n3YcokkymxeCDJHP6Csrh55E3qyPtNWK3EBL2_mx6C2Zgo75Oczwwv8PVpAICsn-SFt32SY0LI1Lf8KMhgJS3NHR5YUQCCoNoAeHS-6WKBxy7sP-QQ2-dvH-B8YtbSDgpKaPj_bWEK5pQoGgBkBUYl3PHzhami4vNYJxPJA2B6x07USal5xvTG1WkYKQNYf7GSDVYu2PE0G7nnidDpmWP97b_e5RnZx0Wd2kUGsxn_C0XeBh8yywy21bRmL0",
        desc: "Our Primary School offers a wide range of experiences, activities and opportunities to the pupils.",
        checks: [
            "Solid academic foundation",
            "Moral and spiritual development",
        ],
    },
    {
        id: "college",
        name: "College",
        icon: "school",
        color: "bg-brand-yellow",
        textColor: "text-brand-yellow",
        img: "https://lh3.googleusercontent.com/aida-public/AB6AXuB4BqHvG-WcVJBCzaa9s2tJByYptJK_j9kEuO9g30h8i8qAmeMzN_tv06gxVd_ueFuHpJltquJTNvdJPsx9kc1exD11A-JVBLBhOsB9i7NF2my7RJAc3kJT7TAA3qCwhIUheh18V8Yt8mHDgxrEpak2yvI9c31VPbnaqMBxbpxk0soOiwhiKrqT-HQU2j4xd_5TbNEnjh-vRVzp341OHNpnysDzx6iRIvhY7i6pIEBS4CbtR4bdb6BG1jUA-qJ8xlze95UF7_vp-mrc",
        desc: "Fruitful Vines provides a balanced and comprehensive educational curriculum for students.",
        checks: [
            "Excellent WAEC/NECO results",
            "Holistic development",
        ],
    },
];

export default function OurSchoolsTabs() {
    const [activeTab, setActiveTab] = useState("creche");
    const activeSchool = SCHOOLS.find((s) => s.id === activeTab) || SCHOOLS[0];

    return (
        <section className="py-20 bg-background-light dark:bg-background-dark">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12">
                    <h2 className="text-3xl md:text-4xl font-display font-bold text-text-light dark:text-text-dark mb-2">
                        Our Schools
                    </h2>
                    <p className="text-muted-light dark:text-muted-dark uppercase text-xs tracking-wider">
                        What We Offer
                    </p>
                    <div className="w-12 h-1 bg-brand-yellow mx-auto mt-4 rounded-full" />
                </div>

                <div className="flex flex-col lg:flex-row gap-8 bg-surface-light dark:bg-surface-dark rounded-3xl shadow-sm overflow-hidden p-8">
                    {/* Tabs Sidebar */}
                    <div className="lg:w-1/3 flex flex-col gap-3">
                        {SCHOOLS.map((school) => {
                            const isActive = activeTab === school.id;
                            return (
                                <button
                                    key={school.id}
                                    onClick={() => setActiveTab(school.id)}
                                    className={`flex items-center gap-3 px-6 py-4 rounded-xl transition-all text-left ${isActive
                                        ? "bg-brand-blue text-white shadow-md"
                                        : "bg-background-light dark:bg-background-dark text-text-light dark:text-text-dark hover:bg-muted-light/10 dark:hover:bg-muted-dark/20"
                                        }`}
                                >
                                    <span
                                        className={`material-icons-outlined ${isActive ? "text-white" : "text-brand-yellow"
                                            }`}
                                    >
                                        {school.icon}
                                    </span>
                                    <span className={`font-semibold ${isActive ? "font-bold" : ""}`}>
                                        {school.name}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Content Area */}
                    <div className="lg:w-2/3 flex flex-col md:flex-row gap-8 items-start animate-fade-in-up">
                        <div className="w-full md:w-1/2 h-64 relative rounded-2xl overflow-hidden shadow-lg">
                            <Image
                                src={activeSchool.img}
                                alt={`${activeSchool.name} room`}
                                fill
                                className="object-cover"
                                unoptimized
                            />
                        </div>
                        <div className="flex-1">
                            <h3 className="text-2xl font-display font-bold text-text-light dark:text-text-dark mb-4">
                                {activeSchool.name}
                            </h3>
                            <p className="text-muted-light dark:text-muted-dark mb-6 leading-relaxed">
                                {activeSchool.desc}
                            </p>
                            <ul className="space-y-3 mb-8">
                                {activeSchool.checks.map((check, i) => (
                                    <li
                                        key={i}
                                        className="flex items-start gap-2 text-sm text-muted-light dark:text-muted-dark"
                                    >
                                        <span className="material-icons-outlined text-brand-yellow text-base">
                                            check_circle
                                        </span>
                                        {check}
                                    </li>
                                ))}
                            </ul>
                            <a
                                href="#"
                                className="inline-block bg-brand-red hover:bg-red-700 text-white font-bold py-3 px-8 rounded-full shadow-md transition-colors"
                            >
                                Read More
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
