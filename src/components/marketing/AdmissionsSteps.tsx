const STEPS = [
  {
    number: 1,
    title: "Make an Inquiry",
    desc: "Contact the school by phone, WhatsApp, or email to ask questions about admissions.",
  },
  {
    number: 2,
    title: "Pay for Application Form",
    desc: "Choose the correct application form and pay securely online.",
  },
  {
    number: 3,
    title: "Download Form After Payment",
    desc: "Once payment is verified, your application form will be available for download.",
  },
  {
    number: 4,
    title: "Submit Completed Form",
    desc: "Complete the form and submit it to the school via email or WhatsApp.",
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
        Our admission process is simple. Follow these four steps to start your child&apos;s journey at Fruitful Vines Schools.
      </p>

      <div className="relative">
        <div className="absolute left-6 top-4 bottom-4 w-0.5 bg-gray-200 dark:bg-gray-700" />

        {STEPS.map((step) => (
          <div key={step.number} className="relative flex gap-6 mb-10 group last:mb-0">
            <div className="flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center font-bold text-xl z-10 border-4 shadow-lg group-hover:scale-110 transition-transform bg-secondary text-navy border-white dark:border-gray-900">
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
