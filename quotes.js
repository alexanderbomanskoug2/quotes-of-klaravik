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
 *                lines: [{ by: "Alexander", text: "…" }, { by: "Patrik", text: "…" }]
 *              `author` is then optional and built from the speakers.
 *   watershed  true = only shown after office hours (17–08, weekends) or with the moon button.
 *   context    Optional. A short note shown after the name, e.g. "om en kund", "på julfesten".
 *   year       Optional. Shown after the name, e.g. 2025.
 *   id         Optional. A fixed id for the link (letters, digits, dashes).
 */
window.quotes = [
  { text: "Endast en gentleman äter röv", author: "Jerry", watershed: true },
  { text: "Jag gillar inte saker som rimmar på bajs", author: "Jens Jacobsen", watershed: false },
  { text: "De ska ge dig för mycket fjong", author: "Tova Westerlund", watershed: false },
  { text: "Kenth har bönor i sin snusdosa!", author: "Fabian Olsson", watershed: false },
  { text: "This IS the biggest one!", author: "Max Sjöstrand", watershed: false },
  { text: "Varje gång en utvecklare säger 'ingen stress' gråter en projektledare", author: "Alexander Boman Skoug", watershed: false },
  { text: "6 liter eller inget!", author: "Alexander Boman Skoug", watershed: false },
  { text: "Det är inte kul att bli slagen, bara att bli skjuten", author: "Fabian Olsson", watershed: false },
  { text: "Får ni också känslan av att vi bara sitter är & leker vuxna?", author: "Tova Westerlund", watershed: false },
  { text: "Leverera - att få lever strösslad över sin måltid (oftast av Max)", author: "Okänd", watershed: false },
  { text: "Där e´ datajux jahh...", author: "Cecil Folkessson", watershed: false },
  { text: "Vi har ett ordspråk, sparka på den Fabian som ligger ner", author: "Daniel Andersen", watershed: false },
  { text: "Jens, vad va det du sa om hemmorroider", author: "Alexander Boman Skoug", watershed: false },
  { text: "Ta det lungt, jag är snart medicinerad", author: "Jens Jacobsen", watershed: false },
  { text: "Man får säga snopp om HR är med", author: "Emma Rask (HR)", watershed: false },
  { text: "Sålt smöret och tappat det igen", author: "Max Sjöstrand", watershed: false },
  { text: "O så kommer den där hudfärgade köttgrejen", author: "Jacob", watershed: true },
  { text: "Jag behöver inga agenter jag har bara skills", author: "Rix", watershed: false },
  { text: "Det är bara att pressa mot munnen och svälja", author: "Pontus Vigstrand", watershed: true },
  { text: "Det är inte säkert att bibeln är 100% rätt", author: "Simon Jackler", watershed: false },
  { text: "Är hans fru singel?", author: "Alexander Boman Skoug", watershed: false },
  { text: "I might be an idiot... I am an idiot!", author: "Marcus Ekelund", watershed: false },
  { text: "Du har inga rättigheter, bara feligheter", author: "Marcus Ekelund", watershed: false },
  {
    lines: [
      { by: "Alexander", text: "Kan du göra det?" },
      { by: "Patrik", text: "Jag har redan glömt vad vi skulle göra" },
      { by: "Alexander", text: "Det har jag också, det var därför jag bad dig att göra det" },
    ],
    watershed: false,
  },
  { text: "Jag fotade en gubbe i en kikare som satt i en liten grej", author: "Simon", watershed: false },
  { text: "Hade du köpt en njure från en afrikan som är ekologisk?", author: "Simon", watershed: true },
  { text: "Vi låter det va tills det inte är ett problem", author: "Patrik", watershed: false },
  { text: "Om han säger det, så kommer jag spy… i min mun!!!", author: "Emma", watershed: false },
  { text: "Jag hatar consent", author: "Sonny", watershed: true },
  { text: "Han låter snygg, jag måste googla honom... Äeehhh...", author: "Emelie", watershed: false },
];
