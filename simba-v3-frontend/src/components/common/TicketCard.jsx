import Card from "../ui/Card";
import Button from "../ui/Button";

export default function TicketCard({ code, onCopy, onShareWA }) {
  return (
    <Card className="p-4 flex items-center justify-between">
      <div>
        <div className="text-xs text-muted">Kode Tiket</div>
        <div className="text-xl font-semibold">{code}</div>
      </div>
      <div className="flex gap-2">
        <Button onClick={onCopy}>Salin</Button>
        <Button onClick={onShareWA}>Bagikan WA</Button>
      </div>
    </Card>
  );
}
