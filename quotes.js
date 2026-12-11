/*
 * Quotes of Klaravik — the collection.
 *
 * Add new quotes at the END of the list: the position gives each quote its
 * lot number ("Objekt nr. 12"). Links to a single quote are built from the
 * quote's text, so reordering or editing text changes them (set `id` to pin one).
 *
 * Fields
 *   text       The quote. Use this for a single speaker.
 *   author     Who said it. For several people, write "Alexander & Patrik".
 *   lines      Instead of `text`, for an exchange between people:
 *                lines: [{ by: "Alexander B. S.", text: "…" }, { by: "Patrik", text: "…" }]
 *              `author` is then optional and built from the speakers.
 *   watershed  true = only shown after office hours (17–08, weekends) or with the moon button.
 *   context    Optional. A short note shown after the name, e.g. "om en kund", "på julfesten".
 *   year       Optional. Shown after the name, e.g. 2025.
 *   id         Optional. A fixed id for the link (letters, digits, dashes).
 */
window.quotes = [
  { text: "Endast en gentleman äter röv", author: "Jerry", watershed: true },
  { text: "Jag gillar inte saker som rimmar på bajs", author: "Jens J.", watershed: false },
  { text: "De ska ge dig för mycket fjong", author: "Tova W.", watershed: false },
  { text: "Kenth har bönor i sin snusdosa!", author: "Fabian O.", watershed: false },
  { text: "This IS the biggest one!", author: "Max S.", watershed: false },
  { text: "Varje gång en utvecklare säger 'ingen stress' gråter en projektledare", author: "Alexander B. S.", watershed: false },
  { text: "6 liter eller inget!", author: "Alexander B. S.", watershed: false },
  { text: "Det är inte kul att bli slagen, bara att bli skjuten", author: "Fabian O.", watershed: false },
  { text: "Får ni också känslan av att vi bara sitter är & leker vuxna?", author: "Tova W.", watershed: false },
  { text: "Leverera - att få lever strösslad över sin måltid (oftast av Max)", author: "Okänd", watershed: false },
  { text: "Där e´ datajux jahh...", author: "Cecil F.", watershed: false },
  { text: "Vi har ett ordspråk, sparka på den Fabian som ligger ner", author: "Daniel A.", watershed: false },
  { text: "Jens, vad va det du sa om hemmorroider", author: "Alexander B. S.", watershed: false },
  { text: "Ta det lungt, jag är snart medicinerad", author: "Jens J.", watershed: false },
  { text: "Man får säga snopp om HR är med", author: "Emma R. (HR)", watershed: false },
  { text: "Sålt smöret och tappat det igen", author: "Max S.", watershed: false },
  { text: "O så kommer den där hudfärgade köttgrejen", author: "Jacob", watershed: true },
  { text: "Jag behöver inga agenter jag har bara skills", author: "Rix", watershed: false },
  { text: "Det är bara att pressa mot munnen och svälja", author: "Pontus V.", watershed: true },
  { text: "Det är inte säkert att bibeln är 100% rätt", author: "Simon J.", watershed: false },
  { text: "Är hans fru singel?", author: "Alexander B. S.", watershed: false },
  { text: "I might be an idiot... I am an idiot!", author: "Marcus E.", watershed: false },
  { text: "Du har inga rättigheter, bara feligheter", author: "Marcus E.", watershed: false },
  {
    lines: [
      { by: "Alexander B. S.", text: "Kan du göra det?" },
      { by: "Patrik", text: "Jag har redan glömt vad vi skulle göra" },
      { by: "Alexander B. S.", text: "Det har jag också, det var därför jag bad dig att göra det" },
    ],
    watershed: false,
  },
  { text: "Jag fotade en gubbe i en kikare som satt i en liten grej", author: "Simon J.", watershed: false },
  { text: "Hade du köpt en njure från en afrikan som är ekologisk?", author: "Simon J.", watershed: true },
  { text: "Vi låter det va tills det inte är ett problem", author: "Patrik", watershed: false },
  { text: "Om han säger det, så kommer jag spy… i min mun!!!", author: "Emma R. (HR)", watershed: false },
  { text: "Jag hatar consent", author: "Sonny", watershed: true },
  { text: "Han låter snygg, jag måste googla honom... Äeehhh...", author: "Emelie", watershed: false },
  { text: "Är det för ditt bajs?", author: "Alexander B. S. & Jens J.", watershed: true },
  {
    lines: [
      { by: "Patrik", text: "Kom och reviewa detta!" },
      { by: "Jens J.", text: "Vadå, har du fisit?" },
    ],
    watershed: false,
  },
];
