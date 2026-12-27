var isTalking = false;
var isPaused = false;

function speak(whatToSay) { 
  var msg = new SpeechSynthesisUtterance();
  msg.text = whatToSay;
  //msg.lang = 'en-US';
  msg.volume = 1; // 0 to 1
  msg.rate = 1; // 0.1 to 10
  msg.pitch = 2; //0 to 2
   msg.onend = function(e) {
    document.querySelector('#output').innerText = (event.elapsedTime/1000) + ' Sek';
  };
  isTalking = true;
  speechSynthesis.speak(msg);
  return new Promise((resolve, reject) => {
    msg.onend = () => {resolve()}
  })
}

 function stopReading() { 
  if(!isTalking) return;
  speechSynthesis.cancel();
  isTalking = false;
  isPaused = false;
}

function pauseOrResumeReading(){
  if(!isTalking) return;
  if(isPaused){
    document.querySelector('#output').innerText = "Und weiter";
    speechSynthesis.resume();
  }
  else{
    document.querySelector('#output').innerText = "Pausiert";
    speechSynthesis.pause();
  }
  isPaused = !isPaused;
}

const weekdays = {"Mo": "Montag", "Di": "Dienstag", 
  "Mi": "Mittwoch", "Do": "Donnerstag", "Fr": "Freitag",
  "Sa": "Samstag", "So": "Sonntag"
};
const nWords = ["ein", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn"];

function howMany(i){
  if(i<11) return `${nWords[i-1]}mal`;
  return `${i}-mal`;
};

// Only an empty file picker (undefined) uses the demo. A pending or invalid file is null.
let selectedMenu;

async function loadFile(input){
  const file = input.files[0];
  const output = document.getElementById("output");
  const error = document.getElementById("menuError");
  const button = document.getElementById("Dishes");
  stopReading();
  document.getElementById("Pause").disabled = true;
  selectedMenu = file ? null : undefined;
  output.textContent = "";
  error.textContent = "";
  button.disabled = !!file;
  if(!file) return;

  try{
    const text = await file.text();
    if(input.files[0] !== file) return;
    const menu = JSON.parse(text);
    const dishes = Object.values(menu);
    if(!dishes.length || !dishes.every(dish =>
      dish && typeof dish.dayOfWeek === "string" && Object.hasOwn(weekdays, dish.dayOfWeek) &&
      typeof dish.description === "string" && dish.description.trim() &&
      (typeof dish.amount === "string" || typeof dish.amount === "number") &&
      /^[1-9]\d*$/.test(dish.amount)
    )) throw new Error();

    selectedMenu = menu;
    output.textContent = text;
    button.disabled = false;
  }
  catch{
    if(input.files[0] === file) error.textContent = "Die Speisekarte konnte nicht gelesen werden.";
  }
}

async function extractDishes(){
  const menu = selectedMenu;
  if(menu === null) return;
  document.getElementById("Dishes").setAttribute("disabled", "disabled");
  document.getElementById("Pause").removeAttribute("disabled");
  isTalking = true;
  isPaused = false;
  let filetext = `{"1": {"dayOfWeek": "Mo", "date": "17.03.2025", "number": "M5", "description": "Maultaschen (vegetarisch)", "amount": "2", "price": "19,00 \u20ac"}, "2": {"dayOfWeek": "Di", "date": "18.03.2025", "number": "M4", "description": "Klassischer Sauerbraten", "amount": "1", "price": "11,80 \u20ac"}, "3": {"dayOfWeek": "Di", "date": "18.03.2025", "number": "M2", "description": "Schweinegulasch", "amount": "1", "price": "10,50 \u20ac"}, "4": {"dayOfWeek": "Mi", "date": "19.03.2025", "number": "M2", "description": "Bratwurst", "amount": "2", "price": "21,00 \u20ac"}, "5": {"dayOfWeek": "Do", "date": "20.03.2025", "number": "M8", "description": "Germkn\u00f6del", "amount": "1", "price": "9,40 \u20ac"}, "6": {"dayOfWeek": "Do", "date": "20.03.2025", "number": "M6", "description": "Deftiger Erbseneintopf", "amount": "1", "price": "9,40 \u20ac"}, "7": {"dayOfWeek": "Fr", "date": "21.03.2025", "number": "M2", "description": "Gekochte Eier", "amount": "2", "price": "21,00 \u20ac"}}`
  var info = menu ?? JSON.parse(filetext);
  
  for ( let x in info){
    const s = info[x]
    let formattedText = `${weekdays[s["dayOfWeek"]]}: ${s["description"]} `+
      ` ${howMany(s["amount"])}.`;
    try{
      if(!isPaused && isTalking){
        await speak(formattedText);
        if(menu !== selectedMenu) return;
      }
    }
    catch(error){
      console.error("Die Speisekarte konnte nicht vorgelesen werden.");
      break;
    }
  }
  document.getElementById("Dishes").removeAttribute("disabled");
  document.getElementById("Pause").setAttribute("disabled", "disabled");
}

