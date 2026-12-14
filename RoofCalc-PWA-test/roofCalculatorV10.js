/**
 * RoofMenage V10 - calculation engine
 * Source: KRZYSZTOF_BUDZINSKI_CALCULATION_CARD(1).xlsx
 * Reproduces the formulas from KARTA OBLICZENIOWA and USTAWIENIA.
 * Does not depend on React Native; import it from your calculator screen.
 */
export const defaultRoofSettings = {
    flatAllowance: 0.12,
    parapetAllowance: 0.15,
    xpsLayers: 2,
    stoneThicknessM: 0.12,
    primerCoverageM2PerL: 4,
    primerPackageL: 20,
    underLayerRollM2: 10,
    antiradiceRollM2: 10,
    elastoflex5RollM2: 10,
    polyFondRollM2: 40,
    polyDrainRollM2: 200,
    xpsPackageM2: 3,
};
export const sampleRoofInputs = {
    projectName: 'Axlarás 8-14',
    flatAreaM2: 800,
    lowParapetLengthM: 100,
    lowParapetHeightM: 0.85,
    highParapetLengthM: 115.67,
    highParapetHeightM: 1.5,
    drainsCount: 10,
    holesCount: 20,
    xpsAreaM2: 800,
    polyFondAreaM2: 800,
    polyDrainAreaM2: 800,
    stoneAreaM2: 800,
};
const checkNonnegative = (name, value) => {
    if (!Number.isFinite(value) || value < 0) {
        throw new Error(`${name}: wartość musi być liczbą >= 0`);
    }
};
const checkPositive = (name, value) => {
    if (!Number.isFinite(value) || value <= 0) {
        throw new Error(`${name}: wartość musi być liczbą > 0`);
    }
};
const packages = (quantity, packageSize) => Math.ceil(quantity / packageSize);
export function calculateRoof(inputs, settings = defaultRoofSettings) {
    for (const [key, value] of Object.entries(inputs)) {
        if (typeof value === 'number')
            checkNonnegative(key, value);
    }
    for (const [key, value] of Object.entries(settings)) {
        if (key.endsWith('Allowance') || key === 'stoneThicknessM' || key === 'xpsLayers') {
            checkNonnegative(key, value);
        }
        else {
            checkPositive(key, value);
        }
    }
    for (const [key, value] of Object.entries({
        drainsCount: inputs.drainsCount,
        holesCount: inputs.holesCount,
        xpsLayers: settings.xpsLayers,
    })) {
        if (!Number.isInteger(value))
            throw new Error(`${key}: wymagana liczba całkowita`);
    }
    const lowArea = inputs.lowParapetLengthM * inputs.lowParapetHeightM;
    const highArea = inputs.highParapetLengthM * inputs.highParapetHeightM;
    const parapets = lowArea + highArea;
    const flatWithAllowance = inputs.flatAreaM2 * (1 + settings.flatAllowance);
    const lowWithAllowance = lowArea * (1 + settings.parapetAllowance);
    const highWithAllowance = highArea * (1 + settings.parapetAllowance);
    const parapetsWithAllowance = lowWithAllowance + highWithAllowance;
    const underLayerTotal = flatWithAllowance + parapetsWithAllowance;
    const primerLiters = inputs.flatAreaM2 / settings.primerCoverageM2PerL;
    const xpsTotal = inputs.xpsAreaM2 * settings.xpsLayers;
    const stoneVolume = inputs.stoneAreaM2 * settings.stoneThicknessM;
    const invoice = [
        { id: 'flat', name: 'Powierzchnia płaska', quantity: inputs.flatAreaM2, unit: 'm²' },
        { id: 'lowParapet', name: 'Ogniomurek niski', quantity: lowArea, unit: 'm²' },
        { id: 'highParapet', name: 'Ogniomurek wysoki', quantity: highArea, unit: 'm²' },
        { id: 'drains', name: 'Spusty', quantity: inputs.drainsCount, unit: 'szt.' },
        { id: 'holes', name: 'Otwory do wywiercenia', quantity: inputs.holesCount, unit: 'szt.' },
        { id: 'xps', name: 'XPS - obmiar 1 warstwy', quantity: inputs.xpsAreaM2, unit: 'm²' },
        { id: 'polyFond', name: 'PolyFondDrainKit', quantity: inputs.polyFondAreaM2, unit: 'm²' },
        { id: 'polyDrain', name: 'PolyDrain', quantity: inputs.polyDrainAreaM2, unit: 'm²' },
        { id: 'stone', name: 'Kamień / substrat', quantity: stoneVolume, unit: 'm³' },
    ];
    const order = [
        { id: 'underLayerFlat', name: 'Elastoflex 3 mm Under Layer - płasko', quantity: flatWithAllowance, unit: 'm²', orderQuantity: packages(flatWithAllowance, settings.underLayerRollM2), orderUnit: 'rol.' },
        { id: 'underLayerParapet', name: 'Elastoflex 3 mm Under Layer - ogniomurki', quantity: parapetsWithAllowance, unit: 'm²', orderQuantity: packages(parapetsWithAllowance, settings.underLayerRollM2), orderUnit: 'rol.' },
        { id: 'underLayerTotal', name: 'Elastoflex 3 mm Under Layer - razem', quantity: underLayerTotal, unit: 'm²', orderQuantity: packages(underLayerTotal, settings.underLayerRollM2), orderUnit: 'rol.' },
        { id: 'antiradice', name: 'Antiradice - tylko płasko', quantity: flatWithAllowance, unit: 'm²', orderQuantity: packages(flatWithAllowance, settings.antiradiceRollM2), orderUnit: 'rol.' },
        { id: 'elastoflex5', name: 'Elastoflex 5 kg - tylko ogniomurki', quantity: parapetsWithAllowance, unit: 'm²', orderQuantity: packages(parapetsWithAllowance, settings.elastoflex5RollM2), orderUnit: 'rol.' },
        { id: 'primer', name: 'PolyPrimer', quantity: primerLiters, unit: 'l', orderQuantity: packages(primerLiters, settings.primerPackageL), orderUnit: 'opak.' },
        { id: 'polyFond', name: 'PolyFondDrainKit - 1 warstwa', quantity: inputs.polyFondAreaM2, unit: 'm²', orderQuantity: packages(inputs.polyFondAreaM2, settings.polyFondRollM2), orderUnit: 'rol.' },
        { id: 'polyDrain', name: 'PolyDrain - 1 warstwa', quantity: inputs.polyDrainAreaM2, unit: 'm²', orderQuantity: packages(inputs.polyDrainAreaM2, settings.polyDrainRollM2), orderUnit: 'rol.' },
        { id: 'xps', name: `XPS - ${settings.xpsLayers} warstwy`, quantity: xpsTotal, unit: 'm²', orderQuantity: packages(xpsTotal, settings.xpsPackageM2), orderUnit: 'paczek' },
        { id: 'stone', name: 'Kamień / substrat', quantity: stoneVolume, unit: 'm³' },
        { id: 'drains', name: 'Spusty', quantity: inputs.drainsCount, unit: 'szt.' },
        { id: 'holes', name: 'Otwory do wywiercenia', quantity: inputs.holesCount, unit: 'szt.' },
    ];
    return {
        measurements: {
            flatAreaM2: inputs.flatAreaM2,
            lowParapetAreaM2: lowArea,
            highParapetAreaM2: highArea,
            totalParapetAreaM2: parapets,
            stoneVolumeM3: stoneVolume,
        },
        invoice,
        order,
    };
}
