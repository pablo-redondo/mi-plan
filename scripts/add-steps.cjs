// One-off content script: adds beginner-friendly cooking steps to every meal
// variant in plan.json, keyed by recipe title (several variants share a title
// across shifts, so each recipe only needs to be written once). Not part of
// the build.
const fs = require('fs');
const path = require('path');

const STEPS = {
  'Avena + huevos + plátano': [
    'Pon la harina de avena en un bol y mezcla con la leche en frío hasta que no queden grumos.',
    'Casca los huevos en una sartén antiadherente con una pizca de sal y pimentón; remueve con una espátula a fuego medio 2-3 min hasta que cuajen.',
    'Pela y corta el plátano en rodajas y sírvelo al lado.',
  ],
  'Huevos + avena + plátano': [
    'Bate los huevos y cuájalos en una sartén antiadherente removiendo con una espátula, 2-3 min a fuego medio, como un revuelto.',
    'Mezcla la avena con la leche en un bol hasta que no queden grumos.',
    'Pela y corta el plátano en rodajas y sirve todo junto.',
  ],
  'Huevos + avena + fruta': [
    'Bate los huevos y cuájalos en una sartén antiadherente removiendo con una espátula, 2-3 min a fuego medio.',
    'Mezcla la avena con la leche en un bol hasta que no queden grumos.',
    'Pela el plátano y lava los frutos rojos; sírvelos por encima.',
  ],
  'Overnight oats + huevos': [
    'La noche anterior: mezcla la avena, la leche y la mantequilla de cacahuete en un tupper con tapa y guarda en la nevera.',
    'Por la mañana, cuece los huevos en un cazo con agua hirviendo 8-9 minutos para que queden duros; enfríalos bajo el grifo y pélalos.',
    'Saca el tupper de la nevera y come la avena directamente, sin calentar.',
  ],
  'Overnight oats (preparado la noche antes)': [
    'La noche anterior: mezcla la avena, la leche y la mantequilla de cacahuete en un tupper con tapa y guarda en la nevera.',
    'Cuece los huevos en agua hirviendo 8-9 minutos para que queden duros; enfríalos y pélalos (puedes hacerlo también la noche anterior).',
    'Por la mañana, come la avena directa de la nevera.',
  ],
  'Pancakes protéicos': [
    'Bate la avena, los huevos y la leche en un vaso o bol hasta tener una masa líquida sin grumos.',
    'Calienta una sartén antiadherente a fuego medio sin aceite y vierte un cucharón de masa por cada pancake.',
    'Cuando salgan burbujas en la superficie (1-2 min), dale la vuelta con una espátula y cocina 1 min más por el otro lado.',
    'Sirve con el skyr por encima y los frutos rojos.',
  ],
  'Pancakes de avena + cottage': [
    'Bate la avena, los huevos y la leche hasta tener una masa sin grumos.',
    'Cocina en una sartén antiadherente sin aceite, 1-2 min por cada lado hasta que doren.',
    'Sirve con el cottage, la miel y la canela por encima.',
  ],
  'Pancakes + skyr + frutos rojos': [
    'Bate la avena, los huevos y la leche hasta tener una masa sin grumos.',
    'Cocina en una sartén antiadherente sin aceite, 1-2 min por cada lado hasta que doren.',
    'Sirve con el skyr, los frutos rojos y la miel por encima.',
  ],
  'Pollo + arroz + brócoli': [
    'Pon el arroz a cocer en agua hirviendo con sal (sigue el tiempo del paquete, normalmente 15-18 min) y escurre.',
    'Salpimienta la pechuga de pollo y hazla a la plancha en una sartén con un poco de aceite, 4-5 min por cada lado hasta que esté dorada y blanca por dentro.',
    'Cuece el brócoli al vapor o en el microondas con un poco de agua, 4-5 min hasta que esté tierno.',
    'Emplata todo junto y añade el AOVE en crudo por encima.',
  ],
  'Pollo + arroz + verdura variada': [
    'Pon el arroz a cocer en agua hirviendo con sal (15-18 min) y escurre.',
    'Salpimienta la pechuga de pollo y hazla a la plancha 4-5 min por cada lado hasta que esté dorada y blanca por dentro.',
    'Cuece la verdura mixta al vapor 5-6 min hasta que esté tierna.',
    'Emplata todo junto y añade el AOVE en crudo por encima.',
  ],
  'Ternera + patata + espinacas': [
    'Pon la patata entera con piel en agua fría a cocer; cuando hierva, cuenta 20-25 min hasta que esté blanda al pincharla con un tenedor.',
    'Salpimienta el filete de ternera y hazlo a la plancha en una sartén caliente, 2-3 min por cada lado al gusto.',
    'Saltea las espinacas con el ajo picado y el AOVE en una sartén a fuego medio 2-3 min hasta que se reduzcan.',
  ],
  'Ternera + patata + ensalada': [
    'Pon la patata entera con piel en agua fría a cocer; cuando hierva, cuenta 20-25 min hasta que esté blanda.',
    'Salpimienta la ternera y hazla a la plancha 2-3 min por cada lado.',
    'Corta la lechuga, el tomate y el pepino para la ensalada, y alíñala con el AOVE y el vinagre.',
  ],
  'Ternera + patata + pimientos': [
    'Precalienta el horno a 200°C. Corta los pimientos en tiras y hornéalos junto a la patata troceada 25-30 min hasta que estén tiernos.',
    'Salpimienta la ternera y hazla a la plancha 2-3 min por cada lado.',
  ],
  'Salmón + quinoa + verdura': [
    'Precalienta el horno a 180°C. Coloca el salmón en una bandeja con eneldo y zumo de limón por encima, y hornea 15 minutos.',
    'Mientras, cuece la quinoa en agua con sal siguiendo el tiempo del paquete (12-15 min) y escurre.',
    'Cuece las judías verdes al vapor o hervidas 8-10 min hasta que estén tiernas.',
  ],
  'Salmón + quinoa + judías verdes': [
    'Precalienta el horno a 180°C. Coloca el salmón con eneldo y limón en una bandeja y hornea 15 minutos.',
    'Cuece la quinoa en agua con sal (12-15 min) y escurre.',
    'Cuece las judías verdes al vapor 8-10 min.',
  ],
  'Salmón + quinoa + espinacas': [
    'Precalienta el horno a 180°C y hornea el salmón 15 minutos.',
    'Cuece la quinoa en agua con sal (12-15 min) y escurre.',
    'Saltea las espinacas con el ajo picado y el AOVE 2-3 min.',
  ],
  'Salmón + patata + espinacas': [
    'Precalienta el horno a 180°C y hornea el salmón 15 minutos.',
    'Cuece la patata entera con piel en agua hirviendo 20-25 min.',
    'Saltea las espinacas con el ajo y el AOVE 2-3 min.',
  ],
  'Garbanzos + atún + tomate': [
    'Escurre los garbanzos de bote y el atún de la lata en un colador.',
    'Corta el tomate, el pepino y la cebolla morada en trozos pequeños.',
    'Mezcla todo en un bol con el zumo de limón y el AOVE.',
  ],
  'Lentejas con pollo desmenuzado': [
    'Cuece la pechuga de pollo en agua hirviendo con sal 12-15 min hasta que esté blanca por dentro; deja enfriar un poco y desmenúzala con dos tenedores.',
    'Escurre las lentejas de bote.',
    'Ralla o corta en daditos la zanahoria y el tomate.',
    'Mezcla todo con el comino, el pimentón y el AOVE.',
  ],
  'Arroz salteado con huevo y verdura': [
    'Si el arroz no está cocido, cuécelo en agua con sal (15-18 min) y escurre.',
    'Bate los huevos y cuájalos en una sartén removiendo, como un revuelto; reserva.',
    'En la misma sartén, saltea el arroz con los guisantes y el maíz 3-4 min.',
    'Añade el huevo, la salsa de soja y el aceite de sésamo; remueve todo junto 1 min más.',
  ],
  'Skyr + frutos secos': [
    'No necesita cocina: sirve el skyr en un bol, añade los frutos secos por encima y espolvorea canela.',
  ],
  'Queso cottage + mantequilla cacahuete': [
    'No necesita cocina: pon el queso cottage en un bol, añade la mantequilla de cacahuete por encima y espolvorea canela.',
  ],
  'Cottage + mantequilla cacahuete': [
    'No necesita cocina: pon el queso cottage en un bol, añade la mantequilla de cacahuete por encima y espolvorea canela.',
  ],
  'Cottage + mantequilla de cacahuete': [
    'No necesita cocina: pon el queso cottage en un bol, añade la mantequilla de cacahuete por encima y espolvorea canela.',
  ],
  'Huevos duros + atún': [
    'Cuece los huevos en agua hirviendo 8-9 minutos para que queden duros; enfríalos bajo el grifo y pélalos.',
    'Escurre el atún de la lata y sirve todo junto.',
  ],
  'Huevos duros + atún + crackers': [
    'Cuece los huevos en agua hirviendo 8-9 minutos; enfríalos y pélalos.',
    'Escurre el atún y sirve con los crackers de arroz.',
  ],
  'Huevos duros + atún + aguacate': [
    'Cuece los huevos en agua hirviendo 8-9 minutos; enfríalos y pélalos.',
    'Escurre el atún. Corta el aguacate justo antes de comer y rocíalo con zumo de limón para que no se oxide.',
  ],
  '2 huevos duros': [
    'Cuece los huevos en agua hirviendo 8-9 minutos; enfríalos bajo el grifo y pélalos.',
  ],
  'Skyr + almendras': [
    'No necesita cocina: sirve el skyr en un bol con las almendras por encima y canela al gusto.',
  ],
  'Skyr + fruta': [
    'No necesita cocina: pela y corta la fruta, y sírvela junto con el skyr.',
  ],
  'Skyr + mantequilla cacahuete + plátano': [
    'No necesita cocina: pon el skyr en un bol, añade la mantequilla de cacahuete y el plátano cortado en rodajas por encima.',
  ],
  'Cottage + avena fría + frutos rojos': [
    'Remoja la avena en la leche 20 minutos en la nevera (o la noche anterior) hasta que se ablande.',
    'Mezcla la avena remojada con el cottage y añade los frutos rojos por encima.',
  ],
  'Tortilla de claras': [
    'Bate las claras con el huevo entero, sal y pimienta.',
    'Vierte en una sartén antiadherente sin aceite a fuego medio y cuaja 2-3 min por cada lado, dándole la vuelta con cuidado con una espátula.',
  ],
  'Batido rápido de avena': [
    'Pon la avena, el isolate, la leche y el plátano pelado y troceado en el vaso de la batidora.',
    'Bate 1-2 minutos hasta que quede homogéneo.',
  ],
  'Batido caseína casero': [
    'Pon el isolate, el skyr y la leche en el vaso de la batidora.',
    'Bate 1 minuto hasta que quede espeso y sin grumos.',
  ],
  'Batido isolate si la C3 fue escasa': [
    'Vierte el agua en un shaker o vaso, añade el cacito de isolate y agita bien hasta que no queden grumos.',
  ],
  'Batido isolate': [
    'Vierte el agua fría en un shaker, añade el cacito de isolate y agita bien hasta que no queden grumos.',
  ],
  'Plátano + batido isolate': [
    'Pela el plátano.',
    'Agita el isolate con la leche en un shaker o vaso hasta que no queden grumos, y come ambos juntos.',
  ],
  'Tostadas con pavo y huevos': [
    'Tuesta el pan en la tostadora.',
    'Bate los huevos y cuájalos en una sartén removiendo con una espátula, 3-4 min a fuego medio.',
    'Sirve las tostadas con el huevo revuelto y el pavo en lonchas encima.',
  ],
  'Tostadas + salmón ahumado + aguacate': [
    'Tuesta el pan en la tostadora.',
    'Bate los huevos y cuájalos en una sartén removiendo, como un revuelto.',
    'Corta el aguacate en láminas y el tomate en rodajas.',
    'Monta las tostadas con el salmón ahumado, el aguacate, el tomate y el huevo.',
  ],
  'Tostadas + atún + tomate': [
    'Tuesta el pan en la tostadora.',
    'Escurre el atún y repártelo por encima de las tostadas junto con el tomate en rodajas y el AOVE.',
  ],
  'Bowl arroz + huevo + aguacate': [
    'Si el arroz no está cocido, cuécelo en agua con sal (15-18 min) y escurre.',
    'Bate los huevos y cuájalos en una sartén removiendo, como un revuelto.',
    'Corta el aguacate en láminas.',
    'Monta el bowl con el arroz, el huevo y el aguacate, y añade la salsa de soja y el sésamo por encima.',
  ],
  'Bowl atún + arroz + aguacate': [
    'Si el arroz no está cocido, cuécelo en agua con sal y escurre.',
    'Escurre el atún de las latas.',
    'Corta el aguacate, el tomate y el pepino.',
    'Monta el bowl con todo junto y alíñalo con la salsa de soja y el zumo de limón.',
  ],
  'Pavo + boniato + ensalada': [
    'Precalienta el horno a 200°C. Pincha el boniato con un tenedor y hornéalo entero 35-40 min hasta que esté blando (o pélalo y trocéalo para que tarde menos, unos 25 min).',
    'Unta el filete de pavo con mostaza y hazlo a la plancha 3-4 min por cada lado.',
    'Corta el tomate y el pepino para la ensalada, y alíñala con el AOVE.',
  ],
  'Pavo + quinoa + aguacate': [
    'Unta el pavo con mostaza y hazlo a la plancha 3-4 min por cada lado.',
    'Cuece la quinoa en agua con sal (12-15 min) y escurre.',
    'Corta el aguacate y los tomates cherry, y alíñalo todo con el AOVE.',
  ],
  'Merluza + lentejas + verdura': [
    'Salpimienta la merluza y hazla a la plancha 2-3 min por cada lado con un chorrito de limón.',
    'Escurre las lentejas de bote.',
    'Cuece la verdura al vapor 8-10 min y alíñalo todo con el AOVE.',
  ],
  'Huevos + pasta integral + tomate': [
    'Cuece la pasta en agua hirviendo con sal el tiempo que indique el paquete; escurre.',
    'Bate los huevos y cuájalos en una sartén removiendo, como un revuelto.',
    'Calienta la salsa de tomate con la albahaca en un cazo 2-3 min.',
    'Mezcla la pasta con el tomate, sirve el huevo por encima y añade el AOVE.',
  ],
  'Ya entrenas, no hay toma aquí': null,
  'Plátano si llevas más de 3h sin comer': null,
  'Nada si la C1 fue hace menos de 2h': null,
  '25g frutos secos': null,
};

const planPath = path.resolve(__dirname, '../src/data/plan.json');
const data = JSON.parse(fs.readFileSync(planPath, 'utf-8'));

let applied = 0;
let missing = new Set();
for (const shift of Object.values(data.shifts)) {
  for (const meal of shift.meals) {
    for (const variant of meal.variants) {
      if (Object.prototype.hasOwnProperty.call(STEPS, variant.title)) {
        variant.steps = STEPS[variant.title];
        applied++;
      } else {
        missing.add(variant.title);
        variant.steps = null;
      }
    }
  }
}

fs.writeFileSync(planPath, JSON.stringify(data, null, 2), 'utf-8');
console.log('Applied steps to', applied, 'variants.');
if (missing.size) {
  console.log('Missing recipes (left as null):', [...missing]);
}
