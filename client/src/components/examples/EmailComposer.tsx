import { EmailComposer } from "../EmailComposer";

export default function EmailComposerExample() {
  return (
    <div className="p-6 max-w-4xl">
      <EmailComposer selectedNewsCount={5} />
    </div>
  );
}
