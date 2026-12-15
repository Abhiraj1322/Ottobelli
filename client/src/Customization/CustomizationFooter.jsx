const CustomizationFooter = ({
  price = 0,
  activeStep = 0,
  totalSteps = 0,
  nextStepName,
  onBack,
  onNext,
}) => {
  return (
    <div className="h-20 shrink-0 border-t border-gray-200 bg-white px-8 flex items-center justify-between">
      {/* Left side will go here */}
<div>
        <div className="text-xl font-medium tracking-tight text-gray-900">
          ${Number(price).toLocaleString()}
        </div>
        <div className="text-xs text-gray-500 mt-0.5">
          CAD · step {activeStep + 1} of {totalSteps}
        </div>
      </div>
      {/* Right side will go here */}
      {/* Right: Back & Next Buttons */}
      <div className="flex items-center gap-3">
        {activeStep > 0 && (
          <button
            type="button"
            onClick={onBack}
            className="px-6 py-3.5 border border-gray-300 text-xs font-semibold tracking-widest uppercase text-gray-900 hover:border-gray-900 transition-colors cursor-pointer"
          >
            BACK
          </button>
        )}

        <button
          type="button"
          onClick={onNext}
          className="px-7 py-3.5 bg-[#141414] text-white text-xs font-semibold tracking-widest uppercase hover:bg-neutral-800 transition-colors cursor-pointer"
        >
          {nextStepName ? `NEXT: ${nextStepName}` : "FINISH"}
        </button>
      </div>
    </div>
  );
};

export default CustomizationFooter;