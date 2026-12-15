const ProductPreview = ({ product }) => {
  return (
      <div className="relative w-full h-full bg-[#F4F3F1] flex items-center justify-center p-8 overflow-hidden">
      {product?.images?.length > 0 ? (
        <img
          src={product.images[0]}
          alt={product.name}
          className=" w-full max-w-lg max-h-[550px] object-contain"
        />
      ) : (
        <p className="text-sm text-gray-400">Image not available</p>
      )}

      
    </div>
  );
};

export default ProductPreview;