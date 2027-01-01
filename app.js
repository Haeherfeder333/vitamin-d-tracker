// create constants for the document elements
const newIntakeFormEl = document.getElementsByTagName("form")[0];
const intakeDateInputEl = document.getElementById("intake-date");
const intakeAmountInputEl = document.getElementById("intake-amount");
const pastIntakesEl = document.getElementById("past-intakes");

// Add the storage key as an app-wide constant
const STORAGE_KEY = "intake-tracker";


// Listen to form submissions.
newIntakeFormEl.addEventListener("submit", (event) => {
  // Prevent the form from submitting to the server
  // since everything is client-side.
  event.preventDefault();

  // Get the data from the form.
  const intakeDate = intakeDateInputEl.value;
  const intakeAmount = intakeAmountInputEl.value;

  // Check if the date is invalid
  
  if (checkDateInvalid(intakeDate) && Number.isInteger(Number(intakeAmount))) {
    // If the date is invalid, exit.
    return;
  }

  // Store the new intake in our client-side storage.
  storeNewIntake(intakeDate, intakeAmount);

  // Refresh the UI.
  renderPastIntakes();

  // Reset the form.
  newIntakeFormEl.reset();
});

function checkDateInvalid(date) {
  // Check that it is not null.
  if (!date) {
    // To make the validation robust we could:
    // 1. add error messaging based on error type
    // 2. Alert assistive technology users about the error
    // 3. move focus to the error location
    // instead, for now, we clear the date.
    newIntakeFormEl.reset();
    // as dates are invalid, we return true
    return true;
  }
  // else
  return false;
}

function storeNewIntake(date, amount) {
  // Get data from storage.
  const intakes = getAllStoredIntakes();

  // Add the new intake object to the end of the array of intake objects.
  intakes.push({ date, amount });

  // Sort the array so that intakes are ordered by date, from newest
  // to oldest.
  intakes.sort((a, b) => new Date(b.date) - new Date(a.date));

  // Store the updated array back in the storage.
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(intakes));
}

function getAllStoredIntakes() {
  // Get the string of intake data from localStorage
  const data = window.localStorage.getItem(STORAGE_KEY);

  // If no intakes were stored, default to an empty array
  // otherwise, return the stored data as parsed JSON
  const intakes = data ? JSON.parse(data) : [];

  return intakes;
}

function renderPastIntakes() {
  // get the parsed string of intakes, or an empty array.
  const intakes = getAllStoredIntakes();

  // Clear the list of past intakes, since we're going to re-render it.
  pastIntakesEl.textContent = "";

  const pastIntakeHeader = document.createElement("h2");
  pastIntakeHeader.textContent = "Frühere Einnahmen";
  pastIntakesEl.appendChild(pastIntakeHeader);

  // exit if there are no intakes
  if (intakes.length === 0) {
    const nodataEl = document.createElement("i");
    nodataEl.textContent = "Keine Daten";
    pastIntakesEl.appendChild(nodataEl);
    return;
  }

  const pastIntakeList = document.createElement("ul");

  // Loop over all intakes and render them.
  intakes.forEach((intake) => {
    const intakeEl = document.createElement("li");
    intakeEl.textContent = `Am ${formatDate(
      intake.date,
    )}: ${intake.amount} * 2000 I.E.`;
    const deleteButtonEl = document.createElement("button");
    deleteButtonEl.textContent = "Löschen";
    deleteButtonEl.addEventListener("click", () => {
      deleteIntake(intake.date, intake.amount);
    });
    intakeEl.appendChild(deleteButtonEl);
    pastIntakeList.appendChild(intakeEl);
  });
  
  pastIntakesEl.appendChild(pastIntakeList);
}

function deleteIntake(date, amount) {
    const intakes = getAllStoredIntakes();
    const updatedIntakes = intakes.filter((intake) => intake.date !== date || intake.amount !== amount);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedIntakes));
    renderPastIntakes();
}

function formatDate(dateString) {
  // Convert the date string to a Date object.
  const date = new Date(dateString);

  // Format the date into a locale-specific string.
  // include your locale for better user experience
  return date.toLocaleDateString("de-DE");
}

// Render the past intakes (if any) when the page loads.
renderPastIntakes();