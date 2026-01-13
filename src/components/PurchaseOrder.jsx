import { forwardRef } from 'react';

const PurchaseOrder = forwardRef(({ data }, ref) => {
  if (!data) return null;

  const {
    customerInfo,
    config,
    lineItems,
    calculations,
    taxRate,
    repName,
    orderDate,
    liftRequired,
  } = data;

  return (
    <div id="purchase-order" ref={ref} className="max-w-4xl mx-auto bg-white p-8 my-4 shadow-lg" style={{ fontFamily: 'Arial, sans-serif' }}>
      {/* Red/Gray header stripe */}
      <div className="flex h-2 mb-4">
        <div className="w-1/2 bg-red-600"></div>
        <div className="w-1/2 bg-gray-400"></div>
      </div>

      {/* Header */}
      <div className="flex justify-between items-start mb-6">
        <div className="flex items-start">
          {/* Logo */}
          <img src="/bcms-logo.png" alt="BCMS Logo" className="w-24 h-24 mr-4 object-contain" />
          <div className="text-sm">
            <p className="font-bold">(877) 683-1168</p>
            <p>PO Box 651 Elkin, NC 28621</p>
            <p>orders@bestchoicemetalstructures.com</p>
          </div>
        </div>
        <div className="text-right">
          <h1 className="text-3xl font-bold text-gray-800">PURCHASE ORDER</h1>
        </div>
      </div>

      {/* Main content grid */}
      <div className="flex gap-4">
        {/* Left column - Customer info and line items */}
        <div className="flex-1">
          {/* Customer Information */}
          <div className="border border-gray-400 mb-4">
            <div className="flex">
              <div className="bg-gray-100 px-2 py-1 font-bold text-sm border-r border-gray-400 w-48">
                CUSTOMER INFORMATION
              </div>
              <div className="flex-1 px-2 py-1 text-sm">
                <span className="font-bold">ORDER DATE:</span> {orderDate}
              </div>
            </div>
          </div>

          {/* Customer fields */}
          <div className="text-sm mb-4 space-y-1">
            <div className="flex border-b border-gray-300 py-1">
              <span className="font-bold w-20">NAME:</span>
              <span className="flex-1">{customerInfo.name}</span>
            </div>
            <div className="flex border-b border-gray-300 py-1">
              <span className="font-bold w-32">INSTALL ADDRESS:</span>
              <span className="flex-1">{customerInfo.address}</span>
            </div>
            <div className="flex border-b border-gray-300 py-1">
              <span className="font-bold w-12">CITY:</span>
              <span className="flex-1">{customerInfo.city}</span>
              <span className="font-bold w-12 ml-4">STATE:</span>
              <span className="w-16">{customerInfo.state}</span>
              <span className="font-bold w-20 ml-4">ZIP CODE:</span>
              <span className="w-20">{customerInfo.zipCode}</span>
            </div>
            <div className="flex border-b border-gray-300 py-1">
              <span className="font-bold w-12">EMAIL:</span>
              <span className="flex-1">{customerInfo.email}</span>
              <span className="font-bold w-16 ml-4">COUNTY:</span>
              <span className="w-32">{customerInfo.county}</span>
            </div>
            <div className="flex border-b border-gray-300 py-1">
              <span className="font-bold w-12">CELL:</span>
              <span className="flex-1">{customerInfo.cell}</span>
              <span className="font-bold w-16 ml-4">PHONE:</span>
              <span className="w-32">{customerInfo.phone}</span>
            </div>
          </div>

          {/* Building Type Section */}
          <div className="border border-gray-400 mb-2">
            <div className="flex text-sm">
              <div className="border-r border-gray-400 p-1 w-32">
                <span className="font-bold">BUILDING TYPE</span>
              </div>
              <div className="flex-1 p-1 text-center">{config.width <= 24 ? 'Standard Carport' : config.width <= 30 ? 'Triplewide Carport' : 'Commercial Building'}</div>
              <div className="border-l border-gray-400 p-1 w-32">
                <span className="font-bold">ROOF STYLE</span>
              </div>
              <div className="flex-1 p-1 text-center">{config.roofStyle === 'boxedEave' ? 'Boxed Eave' : 'Vertical'}</div>
            </div>
          </div>

          {/* Dimensions */}
          <div className="flex text-sm mb-2 border border-gray-400">
            <div className="flex-1 p-1 border-r border-gray-400">
              <span className="font-bold">WIDTH</span>
              <span className="ml-2">{config.width}'</span>
            </div>
            <div className="flex-1 p-1 border-r border-gray-400">
              <span className="font-bold">LENGTH</span>
              <span className="ml-2">{config.length}'</span>
            </div>
            <div className="flex-1 p-1 border-r border-gray-400">
              <span className="font-bold">HEIGHT</span>
              <span className="ml-2">{config.height}'</span>
            </div>
            <div className="flex-1 p-1">
              <span className="font-bold">FRAME GAUGE</span>
              <span className="ml-2">
                <span className={config.frameGauge === '14' ? 'font-bold' : ''}>☐ 14 Gauge</span>
                <span className={`ml-2 ${config.frameGauge === '12' ? 'font-bold' : ''}`}>☐ 12 Gauge</span>
              </span>
            </div>
          </div>

          {/* Colors */}
          <div className="flex text-sm mb-2 border border-gray-400">
            <div className="p-1 font-bold border-r border-gray-400 w-16">COLORS</div>
            <div className="flex-1 p-1 border-r border-gray-400">
              <span className="font-bold">Roof</span>
              <span className="ml-2">{config.colorRoof || '___________'}</span>
            </div>
            <div className="flex-1 p-1 border-r border-gray-400">
              <span className="font-bold">Sides & Ends</span>
              <span className="ml-2">{config.colorSidesEnds || '___________'}</span>
            </div>
            <div className="flex-1 p-1">
              <span className="font-bold">Trim</span>
              <span className="ml-2">{config.colorTrim || '___________'}</span>
            </div>
          </div>

          {/* Yes/No checkboxes */}
          <div className="flex text-sm mb-4 border border-gray-400">
            <div className="flex-1 p-1 border-r border-gray-400">
              <span>Is your surface level?</span>
              <span className="ml-2">{config.surfaceLevel ? '☑ YES' : '☐ YES'}</span>
              <span className="ml-1">{!config.surfaceLevel ? '☑ NO' : '☐ NO'}</span>
            </div>
            <div className="flex-1 p-1 border-r border-gray-400">
              <span>Ready for installation?</span>
              <span className="ml-2">{config.readyForInstall ? '☑ YES' : '☐ YES'}</span>
              <span className="ml-1">{!config.readyForInstall ? '☑ NO' : '☐ NO'}</span>
            </div>
            <div className="flex-1 p-1">
              <span>Electricity Available?</span>
              <span className="ml-2">{config.electricityAvailable ? '☑ YES' : '☐ YES'}</span>
              <span className="ml-1">{!config.electricityAvailable ? '☑ NO' : '☐ NO'}</span>
            </div>
          </div>

          {/* Description table */}
          <table className="w-full text-sm border-collapse mb-4">
            <thead>
              <tr className="bg-gray-200">
                <th className="border border-gray-400 p-1 text-left">DESCRIPTION</th>
                <th className="border border-gray-400 p-1 w-16 text-center">QTY</th>
                <th className="border border-gray-400 p-1 w-24 text-right">PRICE</th>
              </tr>
            </thead>
            <tbody>
              {lineItems.map((item, index) => (
                <tr key={index}>
                  <td className="border border-gray-400 p-1">{item.description}</td>
                  <td className="border border-gray-400 p-1 text-center">{item.qty}</td>
                  <td className="border border-gray-400 p-1 text-right">${(item.price * item.qty).toLocaleString()}</td>
                </tr>
              ))}
              {/* Empty rows */}
              {Array.from({ length: Math.max(0, 10 - lineItems.length) }).map((_, index) => (
                <tr key={`empty-${index}`}>
                  <td className="border border-gray-400 p-1">&nbsp;</td>
                  <td className="border border-gray-400 p-1">&nbsp;</td>
                  <td className="border border-gray-400 p-1">&nbsp;</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Notes */}
          <div className="text-xs mb-4 p-2 border border-gray-300 bg-gray-50">
            <p>**Customer to pay 1/2 of "Balance Due" at the time of scheduling and remaining balance due upon completion**</p>
            <p className="mt-1">**Down Payment & Service Fee Non-Refundable** / SERVICE FEE:</p>
          </div>

          {/* Purchase Agreement */}
          <div className="border border-gray-400 p-2 text-xs mb-4">
            <p className="font-bold mb-2">PURCHASE AGREEMENT (See reverse for terms and conditions)</p>
            <p className="mb-2">
              Best Choice Metal Structures (hereto referred to BCMS) reserves the right to correct any balance/
              pricing errors. BCMS holds the right to repossess any buildings not paid in full upon installation. A labor
              charge will be added for any additional labor such as cutting posts to level carports, building over objects
              such as RV's and moving materials to remote locations, etc. Customer is responsible for pulling any
              permits. Customer understands that all building frames are 1' shorter than roof lengths.
            </p>
            <p className="mb-4">
              By signing this agreement, customer understands and agrees with all terms and conditions found on
              both front and back of this document.
            </p>
            <div className="flex justify-between mt-4">
              <div className="flex-1">
                <p className="border-b border-black w-80">CUSTOMER SIGNATURE</p>
              </div>
              <div>
                <p className="border-b border-black w-40">DATE:</p>
              </div>
            </div>
          </div>

          {/* Installation acceptance */}
          <div className="text-xs border border-gray-400 p-2">
            <p className="mb-2">With customer present at time of installation, customer will sign below to signify acceptance of unit as installed.</p>
            <div className="flex justify-between mt-4">
              <div>
                <p className="border-b border-black w-56">CUSTOMER SIGNATURE:</p>
              </div>
              <div>
                <p className="border-b border-black w-56">INSTALLER SIGNATURE:</p>
              </div>
              <div>
                <p className="border-b border-black w-32">DATE:</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right column - Manufacturer info and totals */}
        <div className="w-64">
          {/* Manufacturer box */}
          <div className="border border-gray-400 p-3 mb-4 text-center">
            <img src="/bcms-logo.png" alt="BCMS Logo" className="w-16 h-16 mx-auto mb-2 object-contain" />
            <p className="font-bold text-sm">MANUFACTURER</p>
            <p className="font-bold">Best Choice Metal Structures</p>
            <p>877-683-1168</p>
            <p className="text-sm">bestchoicemetalstructures.com</p>
            <div className="mt-4 text-left">
              <p><span className="font-bold">REP:</span> {repName}</p>
            </div>
          </div>

          {/* Warning boxes */}
          <div className="bg-red-100 border border-red-400 p-2 text-xs text-red-700 mb-2 text-center font-bold">
            LOT MUST BE LEVEL, NO MORE THAN 3"
            OFF LEVEL AND CLEAR OF OBSTACLES
            OR UNIT MAY NOT BE INSTALLED
          </div>

          <div className="border border-gray-400 p-2 mb-2">
            <p className="text-sm"><span className="font-bold">Installation Surface?</span></p>
            <p>{config.installationSurface || '________________'}</p>
          </div>

          <div className="bg-red-100 border border-red-400 p-2 text-xs text-red-700 mb-4 text-center font-bold">
            NOTE: FRAME IS 1 FT.
            SHORTER THAN ROOF LENGTH
          </div>

          {/* Total Cost Information */}
          <div className="border border-gray-400">
            <div className="bg-gray-200 p-2 font-bold text-center text-sm">
              TOTAL COST INFORMATION
            </div>
            <div className="p-2 text-sm">
              <div className="flex justify-between py-1 border-b border-gray-300">
                <span className="font-bold">SUBTOTAL</span>
                <span>${calculations.subtotal.toLocaleString()}</span>
              </div>
              {calculations.discountAmount > 0 && (
                <div className="flex justify-between py-1 border-b border-gray-300 text-green-600">
                  <span className="font-bold">DISCOUNT ({(calculations.discountRate * 100).toFixed(0)}%)</span>
                  <span>-${calculations.discountAmount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between py-1 border-b border-gray-300">
                <span className="font-bold">TAX</span>
                <span className="text-xs">{taxRate}%</span>
                <span>${calculations.taxAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-300 font-bold">
                <span>TOTAL PRICE</span>
                <span>${calculations.totalPrice.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-300">
                <span className="font-bold">DOWN PAYMENT</span>
                <span>${calculations.downPayment.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-300">
                <span className="font-bold">SERVICE FEE</span>
                <span className="text-xs">(Non-Taxed)</span>
                <span>${calculations.serviceFee.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-300">
                <span className="font-bold">TOTAL DEPOSIT</span>
                <span>${calculations.totalDeposit.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-300">
                <span className="font-bold">SURCHARGE</span>
                <span></span>
              </div>
              <div className="flex justify-between py-1 font-bold text-lg">
                <span>BALANCE DUE</span>
                <span>${calculations.balanceDue.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Payment Information */}
          <div className="border border-gray-400 mt-4">
            <div className="bg-gray-200 p-2 font-bold text-center text-sm">
              PAYMENT INFORMATION
            </div>
            <div className="p-2 text-xs">
              <p className="text-red-600 font-bold mb-2">
                REMAINING BALANCE CARD TRANSACTION
                POSE A 3.1% PROCESSING FEE
              </p>
              <p className="font-bold mb-2">OFFICE USE</p>
              <div className="grid grid-cols-2 gap-2">
                <label className="flex items-center">
                  <span className="border border-gray-400 w-4 h-4 mr-2 inline-block"></span>
                  CASH
                </label>
                <label className="flex items-center">
                  <span className="border border-gray-400 w-4 h-4 mr-2 inline-block"></span>
                  MONEY ORDER
                </label>
                <label className="flex items-center">
                  <span className="border border-gray-400 w-4 h-4 mr-2 inline-block"></span>
                  CASHIER'S CHECK
                </label>
                <label className="flex items-center">
                  <span className="border border-gray-400 w-4 h-4 mr-2 inline-block"></span>
                  OTHER
                </label>
              </div>
            </div>
          </div>

          {/* Dealer Commission (not printed) */}
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded no-print">
            <p className="text-sm font-bold text-blue-800">Dealer Commission:</p>
            <p className="text-lg font-bold text-blue-600">
              ${calculations.commission.toLocaleString()}
              <span className="text-sm font-normal ml-1">({(calculations.commissionRate * 100).toFixed(0)}%)</span>
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="text-right text-xs text-gray-500 mt-4">
        PAGE 1-2
      </div>

      {/* Lift Policy Warning (if applicable) */}
      {liftRequired && (
        <div className="mt-8 p-4 border-2 border-yellow-500 bg-yellow-50">
          <h3 className="font-bold text-lg text-yellow-800 mb-2">LIFT POLICY</h3>
          <p className="text-sm mb-2">
            A Telescopic Fork Lift is needed at time of installation, and to be
            provided by the customer for the following reasons:
          </p>
          <ul className="text-sm list-disc list-inside mb-4">
            <li>Any building wider than 30'</li>
            <li>15' in height or taller</li>
            <li>Any unit with 14x14 RUD or larger</li>
            <li>Any size building with double or ladder legs</li>
            <li>Any Building 22' or Wider, Certified 60/90psf</li>
            <li>Any Building 13' or Taller, Certified 60/90psf</li>
          </ul>
          <p className="text-xs">
            ** Lifts need to hold up to 6,000 - 8,000 lbs minimum // Always
            add an additional 10' to the height to make sure they have enough
            clearance // Has to have forks (NO Baskets, NO Scissor Lifts) **
          </p>
          <div className="mt-4 flex justify-between">
            <div className="border-b border-black w-64">
              <p className="text-xs mt-4">CUSTOMER SIGNATURE</p>
            </div>
            <div className="border-b border-black w-32">
              <p className="text-xs mt-4">DATE</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

PurchaseOrder.displayName = 'PurchaseOrder';

export default PurchaseOrder;
