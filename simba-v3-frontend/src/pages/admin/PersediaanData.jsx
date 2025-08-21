import { useEffect, useState } from "react";
import Card from "../../components/ui/Card";
import Table from "../../components/ui/Table";
import Button from "../../components/ui/Button";
import { api } from "../../lib/api";

export default function PersediaanData() {
  const [rows, setRows] = useState([]);

  const columns = [
    { key: "kode", title: "Kode BMN", dataIndex: "kode_bmn" },
    { key: "nama", title: "Nama", dataIndex: "nama" },
    { key: "stok", title: "Stok", dataIndex: "stok" },
  ];

  useEffect(() => {
    let alive = true;
    api.getSupplies().then((res) => {
      if (alive) setRows(res.items);
    });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Data Persediaan</h1>
        <div className="flex gap-2">
          <Button>Import Excel</Button>
          <Button>Export Excel</Button>
          <Button>Tambah</Button>
        </div>
      </div>
      <Card className="p-4">
        <Table columns={columns} data={rows} />
      </Card>
    </div>
  );
}
