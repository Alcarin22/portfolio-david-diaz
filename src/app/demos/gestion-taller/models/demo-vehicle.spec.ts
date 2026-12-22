import { createVehicleExamples, emptyVehicleDraft, emptyVehicleFilters, filterVehicles, normalizeVehicle, parseVehicleStore, validVehicleImage, vehicleOptions } from './demo-vehicle';

describe('Demo vehicles',()=>{
  it('initializes a varied valid fictional catalog',()=>{
    const store=createVehicleExamples();
    expect(store.vehicles).toHaveLength(18);
    expect(vehicleOptions(store.vehicles,'marca')).toHaveLength(7);
    expect(vehicleOptions(store.vehicles,'categoria')).toHaveLength(8);
    expect(store.vehicles.filter(v=>v.activo)).toHaveLength(16);
    expect(store.vehicles.every(v=>v.imagenUrl===null)).toBe(true);
    expect(parseVehicleStore(store)).toEqual(store);
  });
  it('combines filters, ignores accents and sorts by numeric price',()=>{
    const rows=createVehicleExamples().vehicles;
    const defaults=emptyVehicleFilters();
    expect(filterVehicles(rows,{...defaults,search:'aureon elite'}).map(v=>v.id)).toEqual([9]);
    const sorted=filterVehicles(rows,{...defaults,brand:'Meridian',sort:'precio-desc'});
    expect(sorted.map(v=>v.id)).toEqual([2,1,3]);
    expect(filterVehicles(rows,{...defaults,brand:'Meridian',category:'SUV'}).map(v=>v.id)).toEqual([3]);
    expect(filterVehicles(rows,{...defaults,search:'no match'})).toEqual([]);
  });
  it('validates required fields, prices, image schemes and empty stores',()=>{
    const d={...emptyVehicleDraft(),marca:'  Demo ',modelo:'GT',categoria:'Deportivo'};
    expect(normalizeVehicle(d)?.marca).toBe('Demo');
    for(const price of [-1,1.5,NaN,Infinity,1_000_000_001])expect(normalizeVehicle({...d,precio:price})).toBeNull();
    expect(normalizeVehicle({...d,imagenUrl:' javascript:alert(1)'})).toBeNull();
    expect(validVehicleImage('http://example.test/a.jpg')).toBe(false);
    expect(validVehicleImage('https://user:pass@example.test/a.jpg')).toBe(false);
    expect(validVehicleImage('https://example.test/a.jpg')).toBe(true);
    expect(parseVehicleStore({version:1,nextId:19,vehicles:[]})).toEqual({version:1,nextId:19,vehicles:[]});
    const store=createVehicleExamples();
    expect(parseVehicleStore({...store,vehicles:[...store.vehicles,store.vehicles[0]]})).toBeNull();
  });
});
