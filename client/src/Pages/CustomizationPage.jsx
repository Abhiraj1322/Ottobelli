import { useParams } from "react-router-dom";
import { useEffect,useState } from "react";
import CustomizationNavigation from "../Customization/CustomizationNavigation";
import ProductPreview from "../Customization/ProductPreview";
import CustomizationPanel from "../Customization/CustomizationPanel";
import CustomizationFooter from "../Customization/CustomizationFooter";
import api from "../api/axios";
const CustomizationPage = () => {
  const{productId}=useParams()
const [product, setProduct] = useState([]);
const [forms, setForms] = useState([]);
const [activeStep,setactiveStep]=useState(0)
const [selections, setSelections] = useState({}); 

  useEffect(() => {
  const fetchCustomizationData = async () => {
    try {
      const response = await api.get(
        `/api/custom/customizations/${productId}`
      );

      setProduct(response.data.product);
      setForms(response.data.forms);

    } catch (error) {
      console.error("Error fetching customization data:", error.message);
    }
  };

  fetchCustomizationData();
}, [productId]);


const handleSelectOption = (groupKey, option) => {
  setSelections((prev) => ({
    ...prev,
    [groupKey]: option,
  }));
};



const currentForm = forms[0];
const steps = currentForm?.steps || [];
const currentStep = steps[activeStep];
  const nextStep = steps[activeStep + 1];
  return (
   <div>




 <div className="h-screen flex flex-col overflow-hidden bg-white">
 <CustomizationNavigation
      steps={steps}
      activeStep={activeStep}
      onStepChange={setactiveStep}
    />
    <div className="flex-1 flex overflow-hidden">
      <div className="w-1/2 h-full">
          <ProductPreview product={product} />
      </div>
   <div className="w-1/2 h-full border-l border-gray-20">
         <CustomizationPanel currentStep={currentStep} 
         selections={selections}
  onSelectOption={handleSelectOption}/>
   </div>

    </div>
<CustomizationFooter
        price={product?.price}
        activeStep={activeStep}
        totalSteps={steps.length}
        nextStepName={nextStep?.step}
        onBack={() => setactiveStep((prev) => prev - 1)}
        onNext={() => {
          if (nextStep) {
            setactiveStep((prev) => prev + 1);
          } else {
            console.log("Finished customization");
          }
        }}
      />
  </div>

  
 </div>


  );
};

export default CustomizationPage;