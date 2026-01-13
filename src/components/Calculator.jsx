import { useState, useEffect, useMemo } from 'react';
import {
  STATES,
  COMMISSION_RATES,
  DISCOUNTS,
  ZONES,
  BASE_PRICES_12_24,
  BASE_PRICES_26_30,
  BASE_PRICES_32_40,
  BASE_PRICES_42_60,
  NORTHERN_PRICING_SURCHARGE,
  HEIGHT_UPGRADES,
  HEIGHT_UPGRADES_COMMERCIAL,
  SIDES_ENCLOSED,
  SIDES_ENCLOSED_COMMERCIAL,
  ENDS_ENCLOSED_12_24,
  ENDS_ENCLOSED_26_30,
  ENDS_ENCLOSED_32_40,
  ENDS_ENCLOSED_42_50,
  ENDS_ENCLOSED_52_60,
  ADDONS,
  GARAGE_DOORS,
  WALK_IN_DOORS,
  WINDOWS,
  FRAME_OUTS,
  GABLE_ENDS,
  INSULATION,
  getBuildingType,
  isLiftRequired,
  AVAILABLE_WIDTHS,
  AVAILABLE_LENGTHS,
  AVAILABLE_HEIGHTS,
} from '../data/pricing';

const ALL_STATES = [...STATES.southern, ...STATES.northern].sort();

// Available colors
const COLORS = [
  'Galvalume',
  'Bright White',
  'Brown',
  'Blue',
  'Burgundy',
  'Red',
  'Crimson Red',
  'Green',
  'Forest Green',
  'Pewter Gray',
  'Gray',
  'Black',
  'Clay',
  'Light Stone',
  'Tan',
  'Colony Green',
  'Charcoal',
];

export default function Calculator({ onGenerateQuote }) {
  // Customer info
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    county: '',
    email: '',
    cell: '',
    phone: '',
  });

  // Building configuration
  const [config, setConfig] = useState({
    width: 20,
    length: 21,
    height: 7,
    roofStyle: 'vertical',
    frameGauge: '14',
    legType: 'single',
    certification: 'none',
    colorRoof: '',
    colorSidesEnds: '',
    colorTrim: '',
    surfaceLevel: true,
    readyForInstall: true,
    electricityAvailable: true,
    installationSurface: 'Concrete',
  });

  // Enclosures (4 walls: left/right are long sides, front/back are short ends)
  const [enclosures, setEnclosures] = useState({
    leftSide: false,
    rightSide: false,
    front: false,
    back: false,
    gableEnds: 0,
  });

  // Insulation
  const [insulation, setInsulation] = useState({
    type: 'none', // none, singleBubble, doubleBubble, twoInchFiberglass
    location: 'roof', // roof, walls, both
  });

  // Add-ons
  const [addons, setAddons] = useState({
    fourOnCenter: false,
    jTrim: false,
    sideConnection: 0,
    ratGuard: false,
  });

  // Garage doors
  const [garageDoors, setGarageDoors] = useState([]);

  // Walk-in doors
  const [walkInDoors, setWalkInDoors] = useState([]);

  // Windows
  const [windows, setWindows] = useState([]);

  // Frame outs
  const [frameOuts, setFrameOuts] = useState({
    window: 0,
    walkInDoor: 0,
    dutch45s: 0,
    endOpening: 0,
  });

  // Tax and payment
  const [taxRate, setTaxRate] = useState(0);
  const [downPaymentPercent, setDownPaymentPercent] = useState(10);
  const [serviceFee, setServiceFee] = useState(0);

  // Dealer info
  const [repName, setRepName] = useState('');

  // Determine region from state
  const region = useMemo(() => {
    if (STATES.southern.includes(customerInfo.state)) return 'southern';
    if (STATES.northern.includes(customerInfo.state)) return 'northern';
    return null;
  }, [customerInfo.state]);

  // Get zone info
  const zoneInfo = useMemo(() => {
    for (const [zone, info] of Object.entries(ZONES)) {
      if (info.states.includes(customerInfo.state)) {
        return { zone, ...info };
      }
    }
    return null;
  }, [customerInfo.state]);

  // Calculate base price
  const basePrice = useMemo(() => {
    const { width, length, roofStyle } = config;
    const key = `${width}x${length}`;
    const style = roofStyle === 'boxedEave' ? 'boxedEave' : 'vertical';

    // Commercial 42'-60'
    if (width >= 42) {
      let price = BASE_PRICES_42_60[key] || 0;
      if (region === 'northern' && NORTHERN_PRICING_SURCHARGE[length]) {
        price += NORTHERN_PRICING_SURCHARGE[length];
      }
      return price;
    }

    // Commercial 32'-40'
    if (width >= 32) {
      let price = BASE_PRICES_32_40[key] || 0;
      if (region === 'northern' && NORTHERN_PRICING_SURCHARGE[length]) {
        price += NORTHERN_PRICING_SURCHARGE[length];
      }
      return price;
    }

    // Triplewide 26'-30'
    if (width >= 26) {
      const prices = region === 'northern' ? BASE_PRICES_26_30.northern : BASE_PRICES_26_30.southern;
      return prices?.[style]?.[key] || 0;
    }

    // Standard 12'-24'
    const prices = region === 'northern' ? BASE_PRICES_12_24.northern : BASE_PRICES_12_24.southern;
    return prices?.[style]?.[key] || 0;
  }, [config.width, config.length, config.roofStyle, region]);

  // Calculate height upgrade
  const heightUpgrade = useMemo(() => {
    const { width, height, length, legType, frameGauge } = config;
    if (height <= 7) return 0;

    // Commercial buildings
    if (width >= 32) {
      if (height <= 14) {
        return HEIGHT_UPGRADES_COMMERCIAL.doubleLeg[height]?.[length] || 0;
      }
      return HEIGHT_UPGRADES_COMMERCIAL.ladderLeg[height]?.[length] || 0;
    }

    // Standard/Triplewide
    if (height <= 11 && legType === 'single') {
      return HEIGHT_UPGRADES.singleLeg[height]?.[length] || 0;
    }
    if (height >= 12 && height <= 14 && frameGauge === '12' && legType === 'single') {
      return HEIGHT_UPGRADES.singleLeg12ga[length] || 0;
    }
    if (height <= 15 && legType === 'double') {
      return HEIGHT_UPGRADES.doubleLeg[height]?.[length] || 0;
    }
    if (height >= 16 && legType === 'ladder') {
      return HEIGHT_UPGRADES.ladderLeg[height]?.[length] || 0;
    }

    return HEIGHT_UPGRADES.singleLeg[Math.min(height, 14)]?.[length] || 0;
  }, [config]);

  // Calculate enclosure costs
  const enclosureCosts = useMemo(() => {
    const { width, height, length } = config;
    let total = 0;

    // Get height key for pricing tables
    const getHeightKey = (h) => {
      if (h <= 7) return 7;
      if (h <= 9) return '8-9';
      if (h === 10) return 10;
      if (h <= 12) return '11-12';
      if (h === 13) return 13;
      if (h <= 15) return '14-15';
      if (h === 16) return 16;
      if (h === 17) return 17;
      if (h === 18) return 18;
      if (h === 19) return 19;
      return 20;
    };

    const heightKey = getHeightKey(height);

    // Sides enclosed (left and right are the long walls)
    const sidesCount = (enclosures.leftSide ? 1 : 0) + (enclosures.rightSide ? 1 : 0);
    if (sidesCount > 0) {
      let bothSidesPrice = 0;
      if (width >= 32) {
        bothSidesPrice = SIDES_ENCLOSED_COMMERCIAL[heightKey]?.[length] || 0;
      } else {
        bothSidesPrice = SIDES_ENCLOSED[heightKey]?.[length] || 0;
      }
      // Price is for both sides, so divide by 2 for per-side pricing
      total += (bothSidesPrice / 2) * sidesCount;
    }

    // Ends enclosed (front and back are the short walls)
    const endsCount = (enclosures.front ? 1 : 0) + (enclosures.back ? 1 : 0);
    if (endsCount > 0) {
      let endPrice = 0;
      if (width >= 52) {
        endPrice = ENDS_ENCLOSED_52_60[height]?.[width] || 0;
      } else if (width >= 42) {
        endPrice = ENDS_ENCLOSED_42_50[height]?.[width] || 0;
      } else if (width >= 32) {
        endPrice = ENDS_ENCLOSED_32_40[height]?.[width] || 0;
      } else if (width >= 26) {
        endPrice = ENDS_ENCLOSED_26_30[heightKey]?.[width] || 0;
      } else {
        endPrice = ENDS_ENCLOSED_12_24[heightKey]?.[width] || 0;
      }
      total += endPrice * endsCount;
    }

    // Gable ends
    if (enclosures.gableEnds > 0) {
      let gablePrice = 0;
      if (width >= 52) gablePrice = GABLE_ENDS['52-60'];
      else if (width >= 42) gablePrice = GABLE_ENDS['42-50'];
      else if (width >= 32) gablePrice = GABLE_ENDS['32-40'];
      else if (width >= 26) gablePrice = GABLE_ENDS['26-30'][width] || 0;
      else gablePrice = GABLE_ENDS['12-24'][width] || 0;
      total += gablePrice * enclosures.gableEnds;
    }

    return total;
  }, [config, enclosures]);

  // Calculate add-on costs
  const addonCosts = useMemo(() => {
    const { width, length, frameGauge, certification } = config;
    let total = 0;

    // 4' on center
    if (addons.fourOnCenter) {
      if (width >= 26 && width <= 30) {
        total += ADDONS.fourOnCenter26_30[length] || 0;
      } else if (width < 26) {
        total += ADDONS.fourOnCenter[length] || 0;
      }
    }

    // 12 gauge upgrade
    if (frameGauge === '12') {
      if (width >= 32) {
        total += ADDONS.twelveGaugeCommercial[length] || 0;
      } else if (width >= 26) {
        total += ADDONS.twelveGauge26_30[length] || 0;
      } else {
        total += ADDONS.twelveGauge[length] || 0;
      }
    }

    // J-Trim
    if (addons.jTrim) {
      total += ADDONS.jTrim[length] || 0;
    }

    // Side connection
    if (addons.sideConnection > 0) {
      const perSide = width >= 32
        ? ADDONS.sideConnectionCommercial[length]
        : ADDONS.sideConnection[length];
      total += (perSide || 0) * addons.sideConnection;
    }

    // Certification
    if (certification === '140/30' && width < 32) {
      total += ADDONS.cert14030[length] || 0;
    } else if (certification === '115/60') {
      total += (width >= 32 ? ADDONS.cert11560Commercial : ADDONS.cert11560)[length] || 0;
    } else if (certification === '115/90') {
      total += (width >= 32 ? ADDONS.cert11590Commercial : ADDONS.cert11590)[length] || 0;
    }

    // Rat guard
    if (addons.ratGuard) {
      total += ADDONS.ratGuard[length] || 0;
    }

    return total;
  }, [config, addons]);

  // Calculate door and window costs
  const doorWindowCosts = useMemo(() => {
    let total = 0;

    // Garage doors
    garageDoors.forEach(door => {
      total += (GARAGE_DOORS[door.size] || 0) * door.qty;
      if (door.colored) {
        total += 200 * door.qty;
      }
    });

    // Walk-in doors
    walkInDoors.forEach(door => {
      if (door.type === 'standard') total += WALK_IN_DOORS.standard * door.qty;
      else if (door.type === 'deluxe') total += WALK_IN_DOORS.deluxe * door.qty;
      else if (door.type === 'double') total += WALK_IN_DOORS.double * door.qty;
    });

    // Windows
    windows.forEach(win => {
      total += (WINDOWS[win.size] || 0) * win.qty;
    });

    // Frame outs
    total += FRAME_OUTS.window * frameOuts.window;
    total += FRAME_OUTS.walkInDoor * frameOuts.walkInDoor;
    total += FRAME_OUTS.dutch45s * frameOuts.dutch45s;
    const endOpeningPrice = config.width >= 32 ? FRAME_OUTS.endOpeningCommercial : FRAME_OUTS.endOpening;
    total += endOpeningPrice * frameOuts.endOpening;

    return total;
  }, [garageDoors, walkInDoors, windows, frameOuts, config.width]);

  // Calculate insulation costs
  const insulationCosts = useMemo(() => {
    if (insulation.type === 'none') return 0;

    const { width, length, height } = config;
    const pricePerSqFt = INSULATION[insulation.type] || 0;

    // Calculate square footage based on location
    const roofSqFt = width * length;
    const wallsSqFt = 2 * (width * height) + 2 * (length * height); // All 4 walls

    let totalSqFt = 0;
    if (insulation.location === 'roof') {
      totalSqFt = roofSqFt;
    } else if (insulation.location === 'walls') {
      totalSqFt = wallsSqFt;
    } else if (insulation.location === 'both') {
      totalSqFt = roofSqFt + wallsSqFt;
    }

    return totalSqFt * pricePerSqFt;
  }, [insulation, config]);

  // Calculate subtotal
  const subtotal = useMemo(() => {
    return basePrice + heightUpgrade + enclosureCosts + addonCosts + doorWindowCosts + insulationCosts;
  }, [basePrice, heightUpgrade, enclosureCosts, addonCosts, doorWindowCosts, insulationCosts]);

  // Calculate discount (Southern states only)
  const discount = useMemo(() => {
    if (region !== 'southern') return { rate: 0, amount: 0 };

    const discountTier = DISCOUNTS.southern.find(
      tier => subtotal >= tier.min && subtotal <= tier.max
    );

    if (discountTier) {
      return {
        rate: discountTier.rate,
        amount: subtotal * discountTier.rate,
      };
    }

    return { rate: 0, amount: 0 };
  }, [subtotal, region]);

  // Calculate totals
  const calculations = useMemo(() => {
    const discountedSubtotal = subtotal - discount.amount;
    const taxAmount = discountedSubtotal * (taxRate / 100);
    const totalPrice = discountedSubtotal + taxAmount;
    const commissionRate = region === 'northern' ? COMMISSION_RATES.northern : COMMISSION_RATES.southern;
    const commission = discountedSubtotal * commissionRate;
    // Down payment equals commission
    const downPayment = commission;
    const totalDeposit = downPayment + serviceFee;
    const balanceDue = totalPrice - totalDeposit;

    return {
      subtotal,
      discountRate: discount.rate,
      discountAmount: discount.amount,
      discountedSubtotal,
      taxAmount,
      totalPrice,
      downPayment,
      serviceFee,
      totalDeposit,
      balanceDue,
      commissionRate,
      commission,
    };
  }, [subtotal, discount, taxRate, serviceFee, region]);

  // Check if lift is required
  const liftRequired = useMemo(() => {
    return isLiftRequired({
      ...config,
      garageDoors,
    });
  }, [config, garageDoors]);

  // Get available lengths based on width and roof style
  const availableLengths = useMemo(() => {
    const { width, roofStyle } = config;
    let maxLength = 41; // Default for 12'-30' widths

    // Commercial buildings (32'+) can go up to 51'
    if (width >= 32) {
      maxLength = 51;
    }

    // Boxed eave buildings can only go up to 36'
    if (roofStyle === 'boxedEave') {
      maxLength = Math.min(maxLength, 36);
    }

    return AVAILABLE_LENGTHS.filter(l => l <= maxLength);
  }, [config.width, config.roofStyle]);

  // Handle form submission
  const handleGenerateQuote = () => {
    const lineItems = [];

    // Base building
    lineItems.push({
      description: `${config.width}'x${config.length}' ${config.roofStyle === 'boxedEave' ? 'Boxed Eave' : 'Vertical'} ${getBuildingType(config.width)}`,
      qty: 1,
      price: basePrice,
    });

    // Height upgrade
    if (heightUpgrade > 0) {
      lineItems.push({
        description: `Height Upgrade to ${config.height}' (${config.legType} leg)`,
        qty: 1,
        price: heightUpgrade,
      });
    }

    // 12 gauge upgrade
    if (config.frameGauge === '12') {
      const price = config.width >= 32
        ? ADDONS.twelveGaugeCommercial[config.length]
        : config.width >= 26
          ? ADDONS.twelveGauge26_30[config.length]
          : ADDONS.twelveGauge[config.length];
      lineItems.push({
        description: '12 Gauge Frame Upgrade',
        qty: 1,
        price: price || 0,
      });
    }

    // Sides enclosed (long walls)
    const getHeightKey = (h) => {
      if (h <= 7) return 7;
      if (h <= 9) return '8-9';
      if (h === 10) return 10;
      if (h <= 12) return '11-12';
      if (h === 13) return 13;
      if (h <= 15) return '14-15';
      return h;
    };
    const heightKey = getHeightKey(config.height);
    const bothSidesPrice = config.width >= 32
      ? SIDES_ENCLOSED_COMMERCIAL[heightKey]?.[config.length]
      : SIDES_ENCLOSED[heightKey]?.[config.length];
    const perSidePrice = (bothSidesPrice || 0) / 2;

    if (enclosures.leftSide) {
      lineItems.push({
        description: 'Left Side Enclosed',
        qty: 1,
        price: perSidePrice,
      });
    }
    if (enclosures.rightSide) {
      lineItems.push({
        description: 'Right Side Enclosed',
        qty: 1,
        price: perSidePrice,
      });
    }

    // Ends enclosed (short walls)
    let endPrice = 0;
    if (config.width >= 52) {
      endPrice = ENDS_ENCLOSED_52_60[config.height]?.[config.width] || 0;
    } else if (config.width >= 42) {
      endPrice = ENDS_ENCLOSED_42_50[config.height]?.[config.width] || 0;
    } else if (config.width >= 32) {
      endPrice = ENDS_ENCLOSED_32_40[config.height]?.[config.width] || 0;
    } else if (config.width >= 26) {
      endPrice = ENDS_ENCLOSED_26_30[heightKey]?.[config.width] || 0;
    } else {
      endPrice = ENDS_ENCLOSED_12_24[heightKey]?.[config.width] || 0;
    }

    if (enclosures.front) {
      lineItems.push({
        description: 'Front End Enclosed',
        qty: 1,
        price: endPrice,
      });
    }
    if (enclosures.back) {
      lineItems.push({
        description: 'Back End Enclosed',
        qty: 1,
        price: endPrice,
      });
    }

    // Garage doors
    garageDoors.forEach(door => {
      lineItems.push({
        description: `${door.size} Garage Door${door.colored ? ' (Colored)' : ''}`,
        qty: door.qty,
        price: (GARAGE_DOORS[door.size] || 0) + (door.colored ? 200 : 0),
      });
    });

    // Walk-in doors
    walkInDoors.forEach(door => {
      const typeLabel = door.type === 'standard' ? 'Walk-in Door (Outward)'
        : door.type === 'deluxe' ? 'Walk-in Door (Inward)'
        : 'Double Door';
      lineItems.push({
        description: typeLabel,
        qty: door.qty,
        price: WALK_IN_DOORS[door.type],
      });
    });

    // Windows
    windows.forEach(win => {
      lineItems.push({
        description: `${win.size} Grid Window`,
        qty: win.qty,
        price: WINDOWS[win.size],
      });
    });

    // Other add-ons
    if (addons.fourOnCenter) {
      lineItems.push({
        description: "4' On Center Framing",
        qty: 1,
        price: config.width >= 26 ? ADDONS.fourOnCenter26_30[config.length] : ADDONS.fourOnCenter[config.length],
      });
    }

    if (addons.jTrim) {
      lineItems.push({
        description: 'J-Trim',
        qty: 1,
        price: ADDONS.jTrim[config.length],
      });
    }

    if (addons.ratGuard) {
      lineItems.push({
        description: 'Rat Guard',
        qty: 1,
        price: ADDONS.ratGuard[config.length],
      });
    }

    if (config.certification !== 'none') {
      const certPrices = {
        '140/30': ADDONS.cert14030,
        '115/60': config.width >= 32 ? ADDONS.cert11560Commercial : ADDONS.cert11560,
        '115/90': config.width >= 32 ? ADDONS.cert11590Commercial : ADDONS.cert11590,
      };
      lineItems.push({
        description: `Certification ${config.certification}`,
        qty: 1,
        price: certPrices[config.certification]?.[config.length] || 0,
      });
    }

    // Insulation
    if (insulation.type !== 'none' && insulationCosts > 0) {
      const typeLabels = {
        singleBubble: 'Single Bubble',
        doubleBubble: 'Double Bubble',
        twoInchFiberglass: '2" Fiberglass',
      };
      const locationLabels = {
        roof: 'Roof',
        walls: 'Walls',
        both: 'Roof & Walls',
      };
      lineItems.push({
        description: `${typeLabels[insulation.type]} Insulation (${locationLabels[insulation.location]})`,
        qty: 1,
        price: insulationCosts,
      });
    }

    const quoteData = {
      customerInfo,
      config,
      enclosures,
      insulation,
      addons,
      garageDoors,
      walkInDoors,
      windows,
      frameOuts,
      lineItems,
      calculations,
      taxRate,
      serviceFee,
      repName,
      region,
      zoneInfo,
      liftRequired,
      orderDate: new Date().toLocaleDateString(),
    };

    onGenerateQuote(quoteData);
  };

  // Add garage door
  const addGarageDoor = () => {
    setGarageDoors([...garageDoors, { size: '10x10', qty: 1, colored: false }]);
  };

  // Add walk-in door
  const addWalkInDoor = () => {
    setWalkInDoors([...walkInDoors, { type: 'standard', qty: 1 }]);
  };

  // Add window
  const addWindow = () => {
    setWindows([...windows, { size: '30x30', qty: 1 }]);
  };

  return (
    <div className="max-w-6xl mx-auto p-4">
      {/* Header */}
      <div className="bg-bcms-red text-white p-4 rounded-t-lg">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">BCMS Quote Calculator</h1>
            <p className="text-sm opacity-90">Best Choice Metal Structures</p>
          </div>
          <div className="text-right text-sm">
            <p>(877) 683-1168</p>
            <p>orders@bestchoicemetalstructures.com</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-b-lg shadow-lg p-6">
        {/* Customer Information */}
        <section className="mb-8">
          <h2 className="text-lg font-bold text-bcms-blue border-b-2 border-bcms-blue pb-2 mb-4">
            Customer Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Name</label>
              <input
                type="text"
                value={customerInfo.name}
                onChange={(e) => setCustomerInfo({ ...customerInfo, name: e.target.value })}
                className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700">Install Address</label>
              <input
                type="text"
                value={customerInfo.address}
                onChange={(e) => setCustomerInfo({ ...customerInfo, address: e.target.value })}
                className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">City</label>
              <input
                type="text"
                value={customerInfo.city}
                onChange={(e) => setCustomerInfo({ ...customerInfo, city: e.target.value })}
                className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">State</label>
              <select
                value={customerInfo.state}
                onChange={(e) => setCustomerInfo({ ...customerInfo, state: e.target.value })}
                className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
              >
                <option value="">Select State</option>
                {ALL_STATES.map(state => (
                  <option key={state} value={state}>{state}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Zip Code</label>
              <input
                type="text"
                value={customerInfo.zipCode}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, '').slice(0, 5);
                  setCustomerInfo({ ...customerInfo, zipCode: val });
                }}
                maxLength={5}
                pattern="[0-9]{5}"
                className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
                placeholder="12345"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">County</label>
              <input
                type="text"
                value={customerInfo.county}
                onChange={(e) => setCustomerInfo({ ...customerInfo, county: e.target.value })}
                className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Email</label>
              <input
                type="email"
                value={customerInfo.email}
                onChange={(e) => setCustomerInfo({ ...customerInfo, email: e.target.value })}
                className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Cell</label>
              <input
                type="tel"
                value={customerInfo.cell}
                onChange={(e) => setCustomerInfo({ ...customerInfo, cell: e.target.value })}
                className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
              />
            </div>
          </div>
        </section>

        {/* Building Configuration */}
        <section className="mb-8">
          <h2 className="text-lg font-bold text-bcms-blue border-b-2 border-bcms-blue pb-2 mb-4">
            Building Configuration
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Width</label>
              <select
                value={config.width}
                onChange={(e) => setConfig({ ...config, width: parseInt(e.target.value) })}
                className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
              >
                {AVAILABLE_WIDTHS.map(w => (
                  <option key={w} value={w}>{w}'</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Length</label>
              <select
                value={config.length}
                onChange={(e) => setConfig({ ...config, length: parseInt(e.target.value) })}
                className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
              >
                {availableLengths.map(l => (
                  <option key={l} value={l}>{l}'</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Height</label>
              <select
                value={config.height}
                onChange={(e) => setConfig({ ...config, height: parseInt(e.target.value) })}
                className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
              >
                {AVAILABLE_HEIGHTS.map(h => (
                  <option key={h} value={h}>{h}'</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Roof Style</label>
              <select
                value={config.roofStyle}
                onChange={(e) => setConfig({ ...config, roofStyle: e.target.value })}
                className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
              >
                <option value="boxedEave">Boxed Eave</option>
                <option value="vertical">Vertical</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Frame Gauge</label>
              <select
                value={config.frameGauge}
                onChange={(e) => setConfig({ ...config, frameGauge: e.target.value })}
                className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
              >
                <option value="14">14 Gauge</option>
                <option value="12">12 Gauge (+${config.width >= 32 ? ADDONS.twelveGaugeCommercial[config.length] : config.width >= 26 ? ADDONS.twelveGauge26_30[config.length] : ADDONS.twelveGauge[config.length]})</option>
              </select>
            </div>
            {config.height >= 12 && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Leg Type</label>
                <select
                  value={config.legType}
                  onChange={(e) => setConfig({ ...config, legType: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
                >
                  <option value="single">Single Leg</option>
                  <option value="double">Double Leg</option>
                  {config.height >= 16 && <option value="ladder">Ladder Leg</option>}
                </select>
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700">Certification</label>
              <select
                value={config.certification}
                onChange={(e) => setConfig({ ...config, certification: e.target.value })}
                className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
              >
                <option value="none">Standard (140mph/30psf)</option>
                <option value="115/60">115mph/60psf</option>
                <option value="115/90">115mph/90psf</option>
              </select>
            </div>
          </div>

          {/* Colors */}
          <div className="grid grid-cols-3 gap-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Roof Color</label>
              <select
                value={config.colorRoof}
                onChange={(e) => setConfig({ ...config, colorRoof: e.target.value })}
                className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
              >
                <option value="">Select Color</option>
                {COLORS.map(color => (
                  <option key={color} value={color}>{color}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Sides & Ends Color</label>
              <select
                value={config.colorSidesEnds}
                onChange={(e) => setConfig({ ...config, colorSidesEnds: e.target.value })}
                className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
              >
                <option value="">Select Color</option>
                {COLORS.map(color => (
                  <option key={color} value={color}>{color}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Trim Color</label>
              <select
                value={config.colorTrim}
                onChange={(e) => setConfig({ ...config, colorTrim: e.target.value })}
                className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
              >
                <option value="">Select Color</option>
                {COLORS.map(color => (
                  <option key={color} value={color}>{color}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Building type indicator */}
          <div className="mt-4 p-3 bg-blue-50 rounded">
            <p className="text-sm">
              <strong>Building Type:</strong> {getBuildingType(config.width)} |{' '}
              <strong>Base Price:</strong> ${basePrice.toLocaleString()}
              {region && (
                <> | <strong>Region:</strong> {region === 'northern' ? 'Northern' : 'Southern'} ({region === 'northern' ? '17%' : '20%'} commission)</>
              )}
            </p>
          </div>
        </section>

        {/* Enclosures */}
        <section className="mb-8">
          <h2 className="text-lg font-bold text-bcms-blue border-b-2 border-bcms-blue pb-2 mb-4">
            Enclosures
          </h2>
          <p className="text-sm text-gray-600 mb-3">Left/Right = long sides (length), Front/Back = short ends (width)</p>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={enclosures.leftSide}
                onChange={(e) => setEnclosures({ ...enclosures, leftSide: e.target.checked })}
                className="mr-2"
              />
              Left Side
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={enclosures.rightSide}
                onChange={(e) => setEnclosures({ ...enclosures, rightSide: e.target.checked })}
                className="mr-2"
              />
              Right Side
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={enclosures.front}
                onChange={(e) => setEnclosures({ ...enclosures, front: e.target.checked })}
                className="mr-2"
              />
              Front
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={enclosures.back}
                onChange={(e) => setEnclosures({ ...enclosures, back: e.target.checked })}
                className="mr-2"
              />
              Back
            </label>
            <div>
              <label className="block text-sm font-medium text-gray-700">Gable Ends</label>
              <select
                value={enclosures.gableEnds}
                onChange={(e) => setEnclosures({ ...enclosures, gableEnds: parseInt(e.target.value) })}
                className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
              >
                <option value="0">None</option>
                <option value="1">1 End</option>
                <option value="2">2 Ends</option>
              </select>
            </div>
          </div>
        </section>

        {/* Insulation */}
        <section className="mb-8">
          <h2 className="text-lg font-bold text-bcms-blue border-b-2 border-bcms-blue pb-2 mb-4">
            Insulation
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Insulation Type</label>
              <select
                value={insulation.type}
                onChange={(e) => setInsulation({ ...insulation, type: e.target.value })}
                className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
              >
                <option value="none">None</option>
                <option value="singleBubble">Single Bubble ($1.00/sq ft)</option>
                <option value="doubleBubble">Double Bubble ($1.20/sq ft)</option>
                <option value="twoInchFiberglass">2" Fiberglass ($1.90/sq ft)</option>
              </select>
            </div>
            {insulation.type !== 'none' && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Location</label>
                <select
                  value={insulation.location}
                  onChange={(e) => setInsulation({ ...insulation, location: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
                >
                  <option value="roof">Roof Only</option>
                  <option value="walls">Walls Only</option>
                  <option value="both">Roof & Walls</option>
                </select>
              </div>
            )}
            {insulation.type !== 'none' && (
              <div className="flex items-end">
                <p className="text-sm text-gray-600">
                  Estimated: ${insulationCosts.toLocaleString()}
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Garage Doors */}
        <section className="mb-8">
          <h2 className="text-lg font-bold text-bcms-blue border-b-2 border-bcms-blue pb-2 mb-4">
            Garage Doors
          </h2>
          {garageDoors.map((door, index) => (
            <div key={index} className="flex items-center gap-4 mb-2">
              <select
                value={door.size}
                onChange={(e) => {
                  const newDoors = [...garageDoors];
                  newDoors[index].size = e.target.value;
                  setGarageDoors(newDoors);
                }}
                className="border border-gray-300 rounded px-3 py-2"
              >
                {Object.keys(GARAGE_DOORS).map(size => (
                  <option key={size} value={size}>{size} (${GARAGE_DOORS[size]})</option>
                ))}
              </select>
              <input
                type="number"
                min="1"
                value={door.qty}
                onChange={(e) => {
                  const newDoors = [...garageDoors];
                  newDoors[index].qty = parseInt(e.target.value) || 1;
                  setGarageDoors(newDoors);
                }}
                className="w-20 border border-gray-300 rounded px-3 py-2"
              />
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={door.colored}
                  onChange={(e) => {
                    const newDoors = [...garageDoors];
                    newDoors[index].colored = e.target.checked;
                    setGarageDoors(newDoors);
                  }}
                  className="mr-2"
                />
                Color (+$200)
              </label>
              <button
                onClick={() => setGarageDoors(garageDoors.filter((_, i) => i !== index))}
                className="text-red-600 hover:text-red-800"
              >
                Remove
              </button>
            </div>
          ))}
          <button
            onClick={addGarageDoor}
            className="mt-2 px-4 py-2 bg-bcms-blue text-white rounded hover:bg-bcms-darkBlue"
          >
            + Add Garage Door
          </button>
        </section>

        {/* Walk-in Doors & Windows */}
        <section className="mb-8">
          <h2 className="text-lg font-bold text-bcms-blue border-b-2 border-bcms-blue pb-2 mb-4">
            Walk-in Doors & Windows
          </h2>
          <div className="grid grid-cols-2 gap-8">
            <div>
              <h3 className="font-semibold mb-2">Walk-in Doors</h3>
              {walkInDoors.map((door, index) => (
                <div key={index} className="flex items-center gap-4 mb-2">
                  <select
                    value={door.type}
                    onChange={(e) => {
                      const newDoors = [...walkInDoors];
                      newDoors[index].type = e.target.value;
                      setWalkInDoors(newDoors);
                    }}
                    className="border border-gray-300 rounded px-3 py-2"
                  >
                    <option value="standard">Outward Swing ($350)</option>
                    <option value="deluxe">Inward Swing ($450)</option>
                    <option value="double">Double Door ($1,000)</option>
                  </select>
                  <input
                    type="number"
                    min="1"
                    value={door.qty}
                    onChange={(e) => {
                      const newDoors = [...walkInDoors];
                      newDoors[index].qty = parseInt(e.target.value) || 1;
                      setWalkInDoors(newDoors);
                    }}
                    className="w-20 border border-gray-300 rounded px-3 py-2"
                  />
                  <button
                    onClick={() => setWalkInDoors(walkInDoors.filter((_, i) => i !== index))}
                    className="text-red-600"
                  >
                    Remove
                  </button>
                </div>
              ))}
              <button
                onClick={addWalkInDoor}
                className="mt-2 px-4 py-2 bg-bcms-blue text-white rounded hover:bg-bcms-darkBlue"
              >
                + Add Walk-in Door
              </button>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Windows</h3>
              {windows.map((win, index) => (
                <div key={index} className="flex items-center gap-4 mb-2">
                  <select
                    value={win.size}
                    onChange={(e) => {
                      const newWindows = [...windows];
                      newWindows[index].size = e.target.value;
                      setWindows(newWindows);
                    }}
                    className="border border-gray-300 rounded px-3 py-2"
                  >
                    <option value="30x30">30"x30" ($175)</option>
                    <option value="30x36">30"x36" ($200)</option>
                  </select>
                  <input
                    type="number"
                    min="1"
                    value={win.qty}
                    onChange={(e) => {
                      const newWindows = [...windows];
                      newWindows[index].qty = parseInt(e.target.value) || 1;
                      setWindows(newWindows);
                    }}
                    className="w-20 border border-gray-300 rounded px-3 py-2"
                  />
                  <button
                    onClick={() => setWindows(windows.filter((_, i) => i !== index))}
                    className="text-red-600"
                  >
                    Remove
                  </button>
                </div>
              ))}
              <button
                onClick={addWindow}
                className="mt-2 px-4 py-2 bg-bcms-blue text-white rounded hover:bg-bcms-darkBlue"
              >
                + Add Window
              </button>
            </div>
          </div>
        </section>

        {/* Add-ons */}
        <section className="mb-8">
          <h2 className="text-lg font-bold text-bcms-blue border-b-2 border-bcms-blue pb-2 mb-4">
            Additional Options
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={addons.fourOnCenter}
                onChange={(e) => setAddons({ ...addons, fourOnCenter: e.target.checked })}
                className="mr-2"
              />
              4' On Center
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={addons.jTrim}
                onChange={(e) => setAddons({ ...addons, jTrim: e.target.checked })}
                className="mr-2"
              />
              J-Trim
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={addons.ratGuard}
                onChange={(e) => setAddons({ ...addons, ratGuard: e.target.checked })}
                className="mr-2"
              />
              Rat Guard
            </label>
            <div>
              <label className="block text-sm font-medium text-gray-700">Side Connections</label>
              <select
                value={addons.sideConnection}
                onChange={(e) => setAddons({ ...addons, sideConnection: parseInt(e.target.value) })}
                className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
              >
                <option value="0">None</option>
                <option value="1">1 Side</option>
                <option value="2">2 Sides</option>
              </select>
            </div>
          </div>
        </section>

        {/* Frame Outs */}
        <section className="mb-8">
          <h2 className="text-lg font-bold text-bcms-blue border-b-2 border-bcms-blue pb-2 mb-4">
            Frame Outs
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Window Frame Outs ($70 ea)</label>
              <input
                type="number"
                min="0"
                value={frameOuts.window}
                onChange={(e) => setFrameOuts({ ...frameOuts, window: parseInt(e.target.value) || 0 })}
                className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Walk-in Door Frame Outs ($85 ea)</label>
              <input
                type="number"
                min="0"
                value={frameOuts.walkInDoor}
                onChange={(e) => setFrameOuts({ ...frameOuts, walkInDoor: parseInt(e.target.value) || 0 })}
                className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Dutch 45's ($100 ea)</label>
              <input
                type="number"
                min="0"
                value={frameOuts.dutch45s}
                onChange={(e) => setFrameOuts({ ...frameOuts, dutch45s: parseInt(e.target.value) || 0 })}
                className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">End Openings (${config.width >= 32 ? '300' : '175'} ea)</label>
              <input
                type="number"
                min="0"
                value={frameOuts.endOpening}
                onChange={(e) => setFrameOuts({ ...frameOuts, endOpening: parseInt(e.target.value) || 0 })}
                className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
              />
            </div>
          </div>
        </section>

        {/* Payment & Tax */}
        <section className="mb-8">
          <h2 className="text-lg font-bold text-bcms-blue border-b-2 border-bcms-blue pb-2 mb-4">
            Payment & Tax
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Tax Rate (%)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={taxRate}
                onChange={(e) => setTaxRate(parseFloat(e.target.value) || 0)}
                className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Service Fee</label>
              <input
                type="number"
                min="0"
                value={serviceFee}
                onChange={(e) => setServiceFee(parseFloat(e.target.value) || 0)}
                className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
              />
            </div>
          </div>
        </section>

        {/* Dealer Info */}
        <section className="mb-8">
          <h2 className="text-lg font-bold text-bcms-blue border-b-2 border-bcms-blue pb-2 mb-4">
            Dealer Information
          </h2>
          <div>
            <label className="block text-sm font-medium text-gray-700">Rep Name</label>
            <input
              type="text"
              value={repName}
              onChange={(e) => setRepName(e.target.value)}
              className="mt-1 block w-full max-w-md border border-gray-300 rounded px-3 py-2"
            />
          </div>
        </section>

        {/* Summary */}
        <section className="mb-8 bg-gray-50 p-6 rounded-lg">
          <h2 className="text-lg font-bold text-bcms-blue border-b-2 border-bcms-blue pb-2 mb-4">
            Quote Summary
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between py-1">
                <span>Subtotal:</span>
                <span className="font-semibold">${calculations.subtotal.toLocaleString()}</span>
              </div>
              {calculations.discountAmount > 0 && (
                <div className="flex justify-between py-1 text-green-600">
                  <span>Discount ({(calculations.discountRate * 100).toFixed(0)}%):</span>
                  <span>-${calculations.discountAmount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between py-1">
                <span>After Discount:</span>
                <span>${calculations.discountedSubtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-1">
                <span>Tax ({taxRate}%):</span>
                <span>${calculations.taxAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-1 border-t pt-2 font-bold">
                <span>Total Price:</span>
                <span>${calculations.totalPrice.toLocaleString()}</span>
              </div>
            </div>
            <div>
              <div className="flex justify-between py-1">
                <span>Down Payment (= Commission):</span>
                <span>${calculations.downPayment.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-1">
                <span>Service Fee:</span>
                <span>${calculations.serviceFee.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-1 font-semibold">
                <span>Total Deposit:</span>
                <span>${calculations.totalDeposit.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-1 border-t pt-2 font-bold text-bcms-red">
                <span>Balance Due:</span>
                <span>${calculations.balanceDue.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Commission display for dealer */}
          {region && (
            <div className="mt-4 pt-4 border-t border-gray-300">
              <div className="flex justify-between py-1 text-bcms-blue">
                <span>Your Commission ({(calculations.commissionRate * 100).toFixed(0)}%):</span>
                <span className="font-bold">${calculations.commission.toLocaleString()}</span>
              </div>
            </div>
          )}

          {/* Warnings */}
          {liftRequired && (
            <div className="mt-4 p-3 bg-yellow-100 border border-yellow-400 rounded text-yellow-800">
              <strong>LIFT REQUIRED:</strong> This building configuration requires a telescopic forklift at installation.
            </div>
          )}

          {zoneInfo && (
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded text-blue-800">
              <strong>Lead Time:</strong> {zoneInfo.leadTime} |{' '}
              {calculations.totalPrice >= zoneInfo.freightThreshold && (
                <><strong>Freight Fee:</strong> ${zoneInfo.freightFee.toLocaleString()}</>
              )}
            </div>
          )}
        </section>

        {/* Generate Quote Button */}
        <div className="text-center">
          <button
            onClick={handleGenerateQuote}
            className="px-8 py-3 bg-bcms-red text-white text-lg font-bold rounded hover:bg-bcms-darkRed transition-colors"
          >
            Generate Purchase Order
          </button>
        </div>
      </div>
    </div>
  );
}
