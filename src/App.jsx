import { useState, useRef } from 'react';
import Calculator from './components/Calculator';
import PurchaseOrder from './components/PurchaseOrder';

function App() {
  const [quoteData, setQuoteData] = useState(null);
  const [showPurchaseOrder, setShowPurchaseOrder] = useState(false);
  const purchaseOrderRef = useRef(null);

  const handleGenerateQuote = (data) => {
    setQuoteData(data);
    setShowPurchaseOrder(true);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleBack = () => {
    setShowPurchaseOrder(false);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {!showPurchaseOrder ? (
        <Calculator onGenerateQuote={handleGenerateQuote} />
      ) : (
        <div>
          <div className="no-print bg-white shadow-sm border-b sticky top-0 z-10">
            <div className="max-w-4xl mx-auto px-4 py-3 flex justify-between items-center">
              <button
                onClick={handleBack}
                className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
              >
                Back to Calculator
              </button>
              <button
                onClick={handlePrint}
                className="px-4 py-2 bg-bcms-red text-white rounded hover:bg-bcms-darkRed"
              >
                Print Purchase Order
              </button>
            </div>
          </div>
          <PurchaseOrder ref={purchaseOrderRef} data={quoteData} />
        </div>
      )}
    </div>
  );
}

export default App;
