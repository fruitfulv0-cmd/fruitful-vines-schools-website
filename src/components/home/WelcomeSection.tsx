export default function WelcomeSection() {
    return (
        <section className="py-16 md:py-24 bg-surface-light dark:bg-surface-dark">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col lg:flex-row gap-12 items-start">
                    {/* Left: welcome text */}
                    <div className="lg:w-2/3">
                        <div className="inline-block border-b-4 border-primary pb-2 mb-6">
                            <h2 className="text-3xl md:text-4xl font-display font-bold text-text-light dark:text-text-dark">
                                Welcome
                            </h2>
                        </div>
                        <div className="prose dark:prose-invert max-w-none text-muted-light dark:text-muted-dark leading-relaxed space-y-4">
                            <p>
                                Welcome to Fruitful Vines Schools, a citadel of learning founded to raise great
                                positive change agents. We are an outstanding Christian school that provides
                                world-class and all-round education with emphasis on academic and moral excellence.
                                We focus on helping students and pupils to reach their full academic potentials while
                                developing them in good morals using biblical principles.
                            </p>
                            <p>
                                The structure of our Schools allows for each child to be treated with special care.
                                The members of our academic faculty are carefully selected by the School Governing
                                Board and comprise the finest of teachers with sound academic background and relevant
                                teaching experience.
                            </p>
                            <p>
                                Assistance is given to students and pupils not only to achieve great academic
                                heights, but also to grow physically, socially and spiritually in a happy and secure
                                environment. Our state-of-the-art facilities include spacious classrooms,
                                audio-visual teaching and e-learning facilities, specialized laboratories, and more.
                            </p>
                            <div className="mt-8 pt-6 border-t border-muted-light/10 dark:border-muted-dark/20">
                                <p className="font-display font-bold text-lg text-primary dark:text-text-dark">
                                    OLUKANNI Titilayo Josephine
                                </p>
                                <p className="text-sm text-muted-light dark:text-muted-dark">
                                    Head of Schools, Fruitful Vines School.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Right: school icon cards */}
                    <div className="lg:w-1/3 flex flex-col items-center justify-center space-y-8">
                        <div className="p-6 bg-background-light dark:bg-background-dark rounded-2xl shadow-inner w-full flex flex-col items-center">
                            <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center shadow mb-4">
                                <span className="material-icons-outlined text-6xl text-primary">school</span>
                            </div>
                            <h4 className="font-display font-bold text-center text-text-light dark:text-text-dark">
                                Fruitful Vines Preparatory
                            </h4>
                        </div>
                        <div className="p-6 bg-background-light dark:bg-background-dark rounded-2xl shadow-inner w-full flex flex-col items-center">
                            <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center shadow mb-4">
                                <span className="material-icons-outlined text-6xl text-primary">local_library</span>
                            </div>
                            <h4 className="font-display font-bold text-center text-text-light dark:text-text-dark">
                                Fruitful Vines College
                            </h4>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
