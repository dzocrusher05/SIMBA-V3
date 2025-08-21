// src/pages/admin/TiketAdmin.jsx
// Lookup tiket internal admin
import { useState } from "react";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
// import { api } from '../../lib/api'

export default function TiketAdmin() {
  const [code, setCode] = useState("");
  const [data, setData] = useState(null);

  const search = async () => {
    if (!code) return;
    // const { data } = await api.get(`/tickets/${code}`)
    setData({ code, status: "pengajuan", detail: { pemohon: "-", item: "-" } });
  };

  return (
    <Card className="p-4">
      <div className="mb-3 font-semibold">Lookup Tiket</div>
      <div className="flex gap-2">
        <Input
          placeholder="SIMBA-XXXXXX"
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
        <Button onClick={search}>Cari</Button>
      </div>
      {data && (
        <div className="mt-4 text-sm">
          <div>
            Kode: <b>{data.code}</b>
          </div>
          <div>
            Status: <b>{data.status}</b>
          </div>
        </div>
      )}
    </Card>
  );
}
