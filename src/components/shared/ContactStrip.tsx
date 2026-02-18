export default function ContactStrip() {
    return (
        <section className="py-12 bg-background-light dark:bg-background-dark">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-[#0f4c81] rounded-2xl p-8 text-center text-text-dark relative overflow-hidden group">
                        <div className="absolute top-4 left-4 bg-surface-light/20 p-2 rounded-lg">
                            <span className="material-icons-outlined">email</span>
                        </div>
                        <h3 className="font-bold text-xl mt-4 mb-2">Write Us</h3>
                        <p className="text-sm opacity-80">info@fruitfulvinesschools.com</p>
                    </div>

                    <div className="bg-[#0f4c81] rounded-2xl p-8 text-center text-text-dark relative overflow-hidden group">
                        <div className="absolute top-4 left-4 bg-surface-light/20 p-2 rounded-lg">
                            <span className="material-icons-outlined">location_on</span>
                        </div>
                        <h3 className="font-bold text-xl mt-4 mb-2">Visit Us</h3>
                        <p className="text-sm opacity-80">Elewura Area, Off Akobo-Olorunda Road, Ibadan</p>
                    </div>

                    <div className="bg-[#0f4c81] rounded-2xl p-8 text-center text-text-dark relative overflow-hidden group">
                        <div className="absolute top-4 left-4 bg-surface-light/20 p-2 rounded-lg">
                            <span className="material-icons-outlined">call</span>
                        </div>
                        <h3 className="font-bold text-xl mt-4 mb-2">Call Us</h3>
                        <p className="text-sm opacity-80">0706 044 9278 | 0816 203 1717</p>
                    </div>
                </div>
            </div>
        </section>
    );
}
