const STEPS = [
  {
    number: 1,
    title: "Make an Inquiry",
    desc: "Reach out to our admissions office via phone or email to learn more about our curriculum and ethos.",
    active: true,
  },
  {
    number: 2,
    title: "Schedule a Visit",
    desc: "Book a tour of our facilities. See our classrooms, laboratories, and meet our dedicated staff.",
    active: false,
  },
  {
    number: 3,
    title: "Submit Application",
    desc: "Complete the application form and submit it along with the required documents listed below.",
    active: false,
  },
  {
    number: "✓",
    title: "Enrollment",
    desc: "Upon acceptance, complete the enrollment process to officially join Fruitful Vines School.",
    active: false,
    isLast: true,
  },
];

export default function AdmissionsSteps() {
  return (
    <div>
      <h2 className="text-3xl font-display font-bold text-navy dark:text-white mb-2">
        How to Apply
      </h2>
      <div className="h-1 w-20 bg-secondary rounded-full mb-6" />
      <p className="text-gray-600 dark:text-gray-400 mb-10">
        Our admission process is designed to be simple and transparent. Follow
        these four steps to secure your child&apos;s future.
      </p>

      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-6 top-4 bottom-4 w-0.5 bg-gray-200 dark:bg-gray-700" />

        {STEPS.map((step, i) => (
          <div key={i} className="relative flex gap-6 mb-10 group last:mb-0">
            <div
              className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center font-bold text-xl z-10 border-4 shadow-lg group-hover:scale-110 transition-transform ${
                step.active || step.isLast
                  ? "bg-secondary text-navy border-white dark:border-gray-900"
                  : "bg-white dark:bg-gray-800 border-2 border-primary text-primary group-hover:bg-primary group-hover:text-white"
              }`}
            >
              {step.number}
            </div>
            <div className="pt-1">
              <h3 className="text-xl font-semibold text-navy dark:text-white mb-2">
                {step.title}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm">{step.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
