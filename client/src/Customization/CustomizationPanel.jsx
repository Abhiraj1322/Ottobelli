const CustomizationPanel = ({ currentStep ,
  selections = {},
  onSelectOption,
}) => {
  return (
    <div className="w-full h-full overflow-y-auto px-12 py-8 bg-white">
      {/* Step heading */}
      <div className="mb-8">
        <h2 className="text-2xl font-medium tracking-tight text-gray-900">
          {currentStep?.step}
        </h2>

        {currentStep?.stepIntro && (
          <p className="mt-2.5 text-sm leading-6 text-gray-500">
            {currentStep.stepIntro}
          </p>
        )}
      </div>

      {/* Customization groups */}
      <div className="space-y-9">
        {currentStep?.groups?.map((group) => (
          <div key={group.groupKey}>
            {/* Group heading */}
            <div className="mb-4">
              <h3 className="text-[11px] font-semibold tracking-[0.15em] uppercase text-gray-900">
                {group.groupName}
              </h3>

              {group.help && (
                <p className="mt-1 text-sm leading-5 text-gray-500">
                  {group.help}
                </p>
              )}
            </div>

            {/* Options */}
            <div className="grid grid-cols-2 gap-3.5">
              {group.options?.map((option) => (
                <button
                  key={option.optionOrder}
                  type="button"
                  onClick={()=>onSelectOption(group.groupKey, option)}
                      className={`min-h-[84px] w-full border p-5 text-left text-sm font-medium text-gray-900 transition-colors duration-150 cursor-pointer ${
                        isSelected
                          ? "border-[#141414] bg-neutral-50"
                          : "border-gray-200 hover:border-gray-900"
                      }`}
                  
                >
                  {option.optionName}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CustomizationPanel;