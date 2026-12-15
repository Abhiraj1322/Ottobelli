const CustomizationNavigation = ({
  steps,
  activeStep,
  onStepChange
}) => {

  return (
<div className="flex items-center justify-start gap-7 px-8 border-b border-gray-200 overflow-x-auto whitespace-nowrap">
  {steps.map((item, index) => (
    <button
      key={item.stepOrder}
      onClick={() => onStepChange(index)}
      type="button"
      className={`relative shrink-0 py-4 text-sm tracking-wide transition-colors duration-200
        ${
          activeStep === index
            ? "text-black font-semibold"
            : "text-gray-400 hover:text-gray-700"
        }`}
    >
      {item.step}

      {activeStep === index && (
        <span className="absolute bottom-0 left-0 h-[2px] w-full bg-[#141414]" />
      )}
    </button>
  ))}
</div>
  );
};

export default CustomizationNavigation;