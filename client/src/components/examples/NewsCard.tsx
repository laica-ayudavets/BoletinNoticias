import { NewsCard } from "../NewsCard";
import { useState } from "react";

export default function NewsCardExample() {
  const [selected, setSelected] = useState(false);

  return (
    <div className="p-6 max-w-2xl">
      <NewsCard
        id="1"
        title="Avances en Inteligencia Artificial: Nueva era de automatización"
        url="https://example.com/article"
        source="TechNews"
        date={new Date(Date.now() - 3600000 * 5)}
        summary="La inteligencia artificial continúa transformando industrias con nuevos avances en procesamiento de lenguaje natural y visión por computadora. Los expertos predicen cambios significativos en los próximos años."
        selected={selected}
        onToggle={() => setSelected(!selected)}
      />
    </div>
  );
}
