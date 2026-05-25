import "./SalesCalculator.css";
import Sidebar from "../../components/Sidebar";
import { useEffect, useMemo, useRef, useState } from "react";
import * as XLSX from "xlsx";
import {
  getSales,
  createSale,
  updateSale,
  deleteSale,
} from "../../api/salesApi";
import {
  HiOutlinePlus,
  HiOutlinePencil,
  HiOutlineTrash,
  HiOutlineXMark,
  HiOutlineCurrencyDollar,
  HiOutlineShoppingCart,
  HiOutlineArrowTrendingUp,
  HiOutlineArrowTrendingDown,
  HiOutlineArrowDownTray,
  HiOutlineArrowUpTray,
} from "react-icons/hi2";

const PAYMENT_OPTIONS = ["Received", "Pending"];



const formatNumber = (value) => {
  const number = Number(value) || 0;
  return number.toLocaleString("en-US");
};

function SalesCalculator() {
  const [sales, setSales] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingSale, setEditingSale] = useState(null);
  const salesImportInputRef = useRef(null);
  const [showImportModal, setShowImportModal] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [selectedImportFile, setSelectedImportFile] = useState(null);
  const [yearFilter, setYearFilter] = useState("All Years");

  const [formData, setFormData] = useState({
    productName: "",
    quantity: "",
    buyingPrice: "",
    sellingPrice: "",
    saleDate: new Date().toISOString().slice(0, 10),
    paymentStatus: "Received",
    notes: "",
  });

  useEffect(() => {

    fetchSales();

  }, []);

const fetchSales = async () => {

  try {

    const data = await getSales();

    setSales(data);

  } catch (error) {

    console.log(error);
  }
};



  const resetForm = () => {
    setFormData({
      productName: "",
      quantity: "",
      buyingPrice: "",
      sellingPrice: "",
      saleDate: new Date().toISOString().slice(0, 10),
      paymentStatus: "Received",
      notes: "",
    });
    setEditingSale(null);
  };

  const openAddModal = () => {
    resetForm();
    setShowModal(true);
  };

  const normalizeSale = (sale) => {

    const quantity = Number(
      sale.quantity ??
      sale.qty ??
      sale.productQty ??
      0
    );

    const buyingPrice = Number(
      sale.buyingPrice ??
      sale.buyPrice ??
      sale.buying_price ??
      0
    );

    const sellingPrice = Number(
      sale.sellingPrice ??
      sale.sellPrice ??
      sale.selling_price ??
      0
    );

    const totalRevenue =
      sale.totalRevenue !== undefined
        ? Number(sale.totalRevenue)
        : sale.total_revenue !== undefined
        ? Number(sale.total_revenue)
        : quantity * sellingPrice;

    const profit =
      sale.profit !== undefined
        ? Number(sale.profit)
        : quantity * (
            sellingPrice - buyingPrice
          );

    const paymentStatus =
      sale.paymentStatus ||
      sale.payment_status ||
      sale.payment ||
      "Pending";

    const receivedAmount =
      sale.receivedAmount !== undefined
        ? Number(sale.receivedAmount)
        : sale.received_amount !== undefined
        ? Number(sale.received_amount)
        : paymentStatus === "Received"
        ? totalRevenue
        : 0;

    return {

      id:
        sale.id || Date.now(),

      productName:
        sale.productName ||
        sale.product_name ||
        sale.product ||
        "",

      quantity,

      buyingPrice,

      sellingPrice,

      saleDate:
        sale.saleDate ||
        sale.sale_date ||
        sale.date ||
        "",

      paymentStatus,

      totalRevenue,

      profit,

      receivedAmount,

      notes:
        sale.notes || "",
    };
  };

  const normalizedSales = useMemo(() => {
    return sales.map(normalizeSale);
  }, [sales]);

  const availableYears = useMemo(() => {
    const years = normalizedSales
      .map((sale) =>
        sale.saleDate
          ? String(new Date(sale.saleDate).getFullYear())
          : ""
      )
      .filter(Boolean);

    return ["All Years", ...new Set(years)];
  }, [normalizedSales]);

  const filteredSales = useMemo(() => {
    if (yearFilter === "All Years") {
      return normalizedSales;
    }

    return normalizedSales.filter((sale) => {
      if (!sale.saleDate) return false;

      return (
        String(new Date(sale.saleDate).getFullYear()) ===
        String(yearFilter)
      );
    });
  }, [normalizedSales, yearFilter]);


  const totals = useMemo(() => {
    return filteredSales.reduce(
      (acc, sale) => {
        const totalRevenue = Number(sale.totalRevenue || 0);
        const profit = Number(sale.profit || 0);

        const receivedValue = Number(
          sale.receivedAmount ||
            sale.received ||
            sale.amountReceived ||
            0
        );

        acc.totalRevenue += totalRevenue;
        acc.totalProfit += profit;
        acc.totalReceived += receivedValue;
        acc.totalPending += Math.max(totalRevenue - receivedValue, 0);

        return acc;
      },
      {
        totalRevenue: 0,
        totalProfit: 0,
        totalReceived: 0,
        totalPending: 0,
      }
    );
  }, [filteredSales]);
  const summaryYearLabel = yearFilter === "All Years" ? "All Years" : yearFilter;
  const liveQuantity = Number(formData.quantity) || 0;
  const liveBuyingPrice = Number(formData.buyingPrice) || 0;
  const liveSellingPrice = Number(formData.sellingPrice) || 0;
  const liveRevenue = liveQuantity * liveSellingPrice;
  const liveProfit = liveQuantity * (liveSellingPrice - liveBuyingPrice);

  const handleEdit = (sale) => {
    const normalized = normalizeSale(sale);

    setEditingSale(normalized);
    setFormData({
      productName: normalized.productName,
      quantity: String(normalized.quantity || ""),
      buyingPrice: String(normalized.buyingPrice || ""),
      sellingPrice: String(normalized.sellingPrice || ""),
      saleDate: normalized.saleDate || new Date().toISOString().slice(0, 10),
      paymentStatus: normalized.paymentStatus || "Received",
      notes: normalized.notes || "",
    });
    setShowModal(true);
  };

  const handleDelete = async (saleId) => {

    const confirmed = window.confirm(
      "Delete this sale record?"
    );

    if (!confirmed) return;

    try {

      await deleteSale(saleId);

      fetchSales();

    } catch (error) {

        console.log(error);

        console.log(error.response?.data);

        alert(
          error.response?.data ||
          "Failed to save sale"
  );
  }
  };

  const closeModal = () => {
    setShowModal(false);
    resetForm();
  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    if (!formData.productName.trim()) {

      alert("Please enter product name.");

      return;
    }

    const quantity = Number(formData.quantity);

    const buyingPrice = Number(formData.buyingPrice);

    const sellingPrice = Number(formData.sellingPrice);

    if (!quantity || quantity <= 0) {

      alert("Please enter valid quantity.");

      return;
    }

    if (buyingPrice < 0 || sellingPrice < 0) {

      alert("Buying price and selling price must be valid.");

      return;
    }

    const totalRevenue =
      quantity * sellingPrice;

    const profit =
      quantity * (sellingPrice - buyingPrice);

    const receivedAmount =
      formData.paymentStatus === "Received"
        ? totalRevenue
        : 0;

    const payload = {

      product_name:
        formData.productName.trim(),

      quantity,

      buying_price:
        buyingPrice,

      selling_price:
        sellingPrice,

      total_revenue:
        totalRevenue,

      profit,

      payment_status:
        formData.paymentStatus,

      received_amount:
        receivedAmount,

      sale_date:
        formData.saleDate,

      notes:
        formData.notes.trim(),
    };

    try {

      if (editingSale) {

        await updateSale(
          editingSale.id,
          payload
        );

      } else {

        await createSale(payload);
      }

      fetchSales();

      closeModal();

    } catch (error) {

      console.log(error);

      alert("Failed to save sale");
    }
  };
  const handleExportSales = () => {
      if (!filteredSales || filteredSales.length === 0) {
        alert("No sales records available to export.");
        return;
      }

      const rows = filteredSales.map((sale, index) => ({
        SL: index + 1,
        Product: sale.productName || "",
        Quantity: sale.quantity || 0,
        "Buy Price": sale.buyingPrice || 0,
        "Sell Price": sale.sellingPrice || 0,
        "Total Revenue": sale.totalRevenue || 0,
        Profit: sale.profit || 0,
        Date: sale.saleDate || "",
        Payment: sale.paymentStatus || "",
        Received: sale.receivedAmount || 0,
        Notes: sale.notes || "",
      }));

      const worksheet = XLSX.utils.json_to_sheet(rows);

      worksheet["!cols"] = [
        { wch: 6 },
        { wch: 24 },
        { wch: 10 },
        { wch: 14 },
        { wch: 14 },
        { wch: 18 },
        { wch: 14 },
        { wch: 14 },
        { wch: 14 },
        { wch: 14 },
        { wch: 35 },
      ];

      const workbook = XLSX.utils.book_new();

      XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        "Sales Records"
      );

      const fileName =
        yearFilter === "All Years"
          ? "all-sales-records.xlsx"
          : `sales-records-${yearFilter}.xlsx`;

      XLSX.writeFile(workbook, fileName);
  };
  const normalizeImportColumn = (value) => {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\*/g, "")
    .replace(/\./g, "")
    .replace(/_/g, " ")
    .replace(/-/g, " ")
    .replace(/\s+/g, " ");
  };

  const normalizeImportNumber = (value) => {
    if (value === null || value === undefined || value === "") {
      return 0;
    }

    const rawValue = String(value)
      .trim()
      .toLowerCase()
      .replace(/,/g, "");

    if (!rawValue) return 0;

    const numberMatch = rawValue.match(/[\d.]+/);

    if (!numberMatch) return 0;

    const numberValue = Number(numberMatch[0]);

    if (Number.isNaN(numberValue)) return 0;

    if (rawValue.includes("lac") || rawValue.includes("lakh")) {
      return numberValue * 100000;
    }

    if (rawValue.includes("crore")) {
      return numberValue * 10000000;
    }

    return numberValue;
  };

  const normalizeImportDate = (value) => {
    if (value === null || value === undefined || value === "") {
      return new Date().toISOString().slice(0, 10);
    }

    if (value instanceof Date) {
      return value.toISOString().slice(0, 10);
    }

    if (typeof value === "number") {
      const parsedDate = XLSX.SSF.parse_date_code(value);

      if (!parsedDate) {
        return new Date().toISOString().slice(0, 10);
      }

      const year = parsedDate.y;
      const month = String(parsedDate.m).padStart(2, "0");
      const day = String(parsedDate.d).padStart(2, "0");

      return `${year}-${month}-${day}`;
    }

    const rawValue = String(value).trim();

    const date = new Date(rawValue);

    if (!Number.isNaN(date.getTime())) {
      return date.toISOString().slice(0, 10);
    }

    return new Date().toISOString().slice(0, 10);
  };

  const getImportValue = (row, columnMap, acceptedNames) => {
    const foundName = acceptedNames.find(
      (name) => columnMap[normalizeImportColumn(name)]
    );

    if (!foundName) return "";

    return row[columnMap[normalizeImportColumn(foundName)]];
  };

  const buildSalePayloadFromImportRow = (row, columnMap) => {
    const productName = String(
      getImportValue(row, columnMap, [
        "Product",
        "Product Name",
        "Item",
        "Item Name",
      ]) || ""
    ).trim();

    const quantity = normalizeImportNumber(
      getImportValue(row, columnMap, [
        "Qty",
        "Quantity",
      ])
    );

    const buyingPrice = normalizeImportNumber(
      getImportValue(row, columnMap, [
        "Buy Price",
        "Buying Price",
        "Purchase Price",
        "Cost Price",
      ])
    );

    const sellingPrice = normalizeImportNumber(
      getImportValue(row, columnMap, [
        "Sell Price",
        "Selling Price",
        "Sales Price",
      ])
    );

    const totalRevenue = quantity * sellingPrice;
    const profit = quantity * (sellingPrice - buyingPrice);

    const paymentStatus =
      String(
        getImportValue(row, columnMap, [
          "Payment",
          "Payment Status",
          "Status",
        ]) || "Received"
      ).trim() || "Received";

    const receivedAmount =
      String(paymentStatus).toLowerCase() === "received"
        ? totalRevenue
        : 0;

    return {
      product_name: productName,
      quantity,
      buying_price: buyingPrice,
      selling_price: sellingPrice,
      total_revenue: totalRevenue,
      profit,
      payment_status: paymentStatus,
      received_amount: receivedAmount,
      sale_date: normalizeImportDate(
        getImportValue(row, columnMap, [
          "Date",
          "Sale Date",
          "Date of Sale",
        ])
      ),
      notes: String(
        getImportValue(row, columnMap, [
          "Notes",
          "Note",
          "Description",
        ]) || ""
      ).trim(),
    };
  };

  const openImportModal = () => {
    setShowImportModal(true);
    setSelectedImportFile(null);
    setDragActive(false);
  };

  const closeImportModal = () => {
    setShowImportModal(false);
    setSelectedImportFile(null);
    setDragActive(false);

    if (salesImportInputRef.current) {
      salesImportInputRef.current.value = "";
    }
  };

  const handleImportFileChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setSelectedImportFile(file);
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    setDragActive(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragActive(false);

    const file = event.dataTransfer.files?.[0];

    if (!file) return;

    setSelectedImportFile(file);
  };
  const submitImportFile = async () => {
  if (!selectedImportFile) {
    alert("Please select a .xlsx or .csv file first.");
    return;
  }

  const fileName = selectedImportFile.name.toLowerCase();

  const isValidFile =
    fileName.endsWith(".xlsx") ||
    fileName.endsWith(".csv");

  if (!isValidFile) {
    alert("Only .xlsx and .csv files are allowed.");
    return;
  }

  try {
    const fileBuffer = await selectedImportFile.arrayBuffer();

    const workbook = XLSX.read(fileBuffer, {
      type: "array",
      cellDates: true,
    });

    const firstSheetName = workbook.SheetNames[0];

    if (!firstSheetName) {
      alert("This file has no sheets.");
      return;
    }

    const worksheet = workbook.Sheets[firstSheetName];

    const rows = XLSX.utils.sheet_to_json(worksheet, {
      defval: "",
    });

    if (rows.length === 0) {
      alert("This file has no sales data.");
      return;
    }

    const originalColumns = Object.keys(rows[0]);

    const columnMap = originalColumns.reduce((acc, columnName) => {
      acc[normalizeImportColumn(columnName)] = columnName;
      return acc;
    }, {});

    const hasProductColumn =
      columnMap[normalizeImportColumn("Product")] ||
      columnMap[normalizeImportColumn("Product Name")] ||
      columnMap[normalizeImportColumn("Item")] ||
      columnMap[normalizeImportColumn("Item Name")];

    if (!hasProductColumn) {
      alert("Import failed. Required column missing: Product.");
      return;
    }

    const payloads = rows
      .map((row) => buildSalePayloadFromImportRow(row, columnMap))
      .filter((payload) => payload.product_name);

    if (payloads.length === 0) {
      alert("Import failed. No rows have product data.");
      return;
    }

    let successCount = 0;
    let failedCount = 0;

    for (const payload of payloads) {
      try {
        await createSale(payload);
        successCount += 1;
      } catch (error) {
        console.log("FAILED SALES IMPORT ROW:", payload, error);
        failedCount += 1;
      }
    }

    await fetchSales();

    closeImportModal();

    if (failedCount > 0) {
      alert(
        `${successCount} sale record(s) imported successfully. ${failedCount} row(s) failed.`
      );
    } else {
      alert(`${successCount} sale record(s) imported successfully.`);
    }
  } catch (error) {
    console.log("IMPORT SALES ERROR:", error);

    const serverMessage =
      error?.response?.data?.message ||
      error?.response?.data ||
      error?.message;

    alert(
      serverMessage
        ? `Import failed: ${serverMessage}`
        : "Import failed. Please check the file format and column names."
    );
  }
  };
  return (
    <div className="sales-page">
      <Sidebar />

      <main className="sales-main">
        <div className="sales-header">
          <div>
            <h1>Sales Calculator</h1>
            <p>Track product sales, revenue &amp; profit</p>
          </div>

          <button className="sales-add-btn" onClick={openAddModal}>
            <HiOutlinePlus size={18} />
            <span>Add Sale</span>
          </button>
        </div>

        <div className="sales-stats-grid">
          <div className="sales-stat-card">
            <div>
              <p>TOTAL REVENUE · {summaryYearLabel}</p>
              <h3>{formatNumber(totals.totalRevenue)}</h3>
            </div>
            <div className="sales-stat-icon blue">
              <HiOutlineCurrencyDollar size={24} />
            </div>
          </div>

          <div className="sales-stat-card">
            <div>
              <p>PROFIT / LOSS · {summaryYearLabel}</p>
              <h3 className={totals.totalProfit >= 0 ? "green" : "red"}>
                {formatNumber(totals.totalProfit)}
              </h3>
            </div>
            <div className="sales-stat-icon green">
              <HiOutlineArrowTrendingUp size={22} />
            </div>
          </div>

          <div className="sales-stat-card">
            <div>
              <p>RECEIVED · {summaryYearLabel}</p>
              <h3 className="green">{formatNumber(totals.totalReceived)}</h3>
            </div>
            <div className="sales-stat-icon green">
              <HiOutlineShoppingCart size={24} />
            </div>
          </div>

          <div className="sales-stat-card">
            <div>
              <p>PENDING · {summaryYearLabel}</p>
              <h3 className="orange">{formatNumber(totals.totalPending)}</h3>
            </div>
            <div className="sales-stat-icon orange">
              <HiOutlineArrowTrendingDown size={22} />
            </div>
          </div>
        </div>

        <div className="sales-records-card">
          <div className="sales-records-header">
            <h2>Sales Records</h2>

            <div className="sales-records-actions">
              <input
                ref={salesImportInputRef}
                type="file"
                accept=".xlsx,.csv"
                onChange={handleImportFileChange}
                style={{ display: "none" }}
              />

              <select
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
              >
                {availableYears.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>

              <button
                type="button"
                className="sales-import-btn"
                onClick={openImportModal}
              >
                <HiOutlineArrowUpTray size={18} />
                <span>Import</span>
              </button>

              <button
                type="button"
                className="sales-export-btn"
                onClick={handleExportSales}
              >
                <HiOutlineArrowDownTray size={18} />
                <span>Export</span>
              </button>
            </div>
          </div>

          <div className="sales-table-wrap">
            <table className="sales-table">
              <thead>
                <tr>
                  <th>SL.</th>
                  <th>PRODUCT</th>
                  <th>QTY</th>
                  <th>BUY PRICE</th>
                  <th>SELL PRICE</th>
                  <th>TOTAL REVENUE</th>
                  <th>PROFIT</th>
                  <th>DATE</th>
                  <th>PAYMENT</th>
                  <th>RECEIVED</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                  {filteredSales.length > 0 ? (
                    filteredSales.map((sale, index) => (
                    <tr key={sale.id}>
                      <td>{index + 1}</td>
                      <td className="product-text">{sale.productName}</td>
                      <td>{formatNumber(sale.quantity)}</td>
                      <td>{formatNumber(sale.buyingPrice)}</td>
                      <td>{formatNumber(sale.sellingPrice)}</td>
                      <td className="revenue-text">
                        {formatNumber(sale.totalRevenue)}
                      </td>
                      <td className={sale.profit >= 0 ? "profit" : "loss"}>
                        {formatNumber(sale.profit)}
                      </td>
                      <td>{sale.saleDate}</td>
                      <td>
                        <span
                          className={`sales-payment-badge ${
                            String(sale.paymentStatus).toLowerCase() ===
                            "received"
                              ? "received"
                              : "pending"
                          }`}
                        >
                          {sale.paymentStatus}
                        </span>
                      </td>
                      <td>{formatNumber(sale.receivedAmount)}</td>
                      <td>
                        <div className="sales-actions">
                          <button
                            type="button"
                            onClick={() => handleEdit(sale)}
                            title="Edit"
                          >
                            <HiOutlinePencil size={20} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(sale.id)}
                            title="Delete"
                          >
                            <HiOutlineTrash size={20} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="11">
                      <div className="sales-empty">
                        <h3>No sales records yet</h3>
                        <p>Click “Add Sale” to create your first record.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
        {showImportModal && (
          <div className="sales-import-modal-overlay" onClick={closeImportModal}>
            <div
              className="sales-import-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sales-import-modal-header">
                <h3>Upload file</h3>

                <button type="button" onClick={closeImportModal}>
                  ×
                </button>
              </div>

              <div
                className={`sales-import-dropzone ${
                  dragActive ? "active" : ""
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => salesImportInputRef.current?.click()}
              >
                <div className="sales-import-dropzone-icon">☁</div>

                {!selectedImportFile ? (
                  <p>
                    Drag &amp; Drop your file or <span>Browse</span>
                  </p>
                ) : (
                  <div className="sales-import-selected-file">
                    <strong>{selectedImportFile.name}</strong>
                    <small>Ready to upload</small>
                  </div>
                )}
              </div>

              <div className="sales-import-modal-footer">
                <p>Supported formats: .xlsx, .csv</p>

                <button
                  type="button"
                  className="sales-import-upload-btn"
                  onClick={submitImportFile}
                >
                  Upload
                </button>
              </div>
            </div>
          </div>
        )}
        {showModal && (
          <div className="sales-modal-overlay">
            <div className="sales-modal">
              <div className="sales-modal-header">
                <h2>{editingSale ? "Edit Sale" : "Record New Sale"}</h2>
                <button type="button" onClick={closeModal}>
                  <HiOutlineXMark size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="sales-form-group">
                  <label>Product Name *</label>
                  <input
                    type="text"
                    placeholder="e.g. Steel Pipe"
                    value={formData.productName}
                    onChange={(e) =>
                      setFormData({ ...formData, productName: e.target.value })
                    }
                  />
                </div>

                <div className="sales-form-grid two">
                  <div className="sales-form-group">
                    <label>Quantity *</label>
                    <input
                      type="number"
                      min="1"
                      placeholder="0"
                      value={formData.quantity}
                      onChange={(e) =>
                        setFormData({ ...formData, quantity: e.target.value })
                      }
                    />
                  </div>

                  <div className="sales-form-group">
                    <label>Date of Sale *</label>
                    <input
                      type="date"
                      value={formData.saleDate}
                      onChange={(e) =>
                        setFormData({ ...formData, saleDate: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="sales-form-grid two">
                  <div className="sales-form-group">
                    <label>Buying Price (per unit)</label>
                    <input
                      type="number"
                      min="0"
                      placeholder="0"
                      value={formData.buyingPrice}
                      onChange={(e) =>
                        setFormData({ ...formData, buyingPrice: e.target.value })
                      }
                    />
                  </div>

                  <div className="sales-form-group">
                    <label>Selling Price (per unit)</label>
                    <input
                      type="number"
                      min="0"
                      placeholder="0"
                      value={formData.sellingPrice}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          sellingPrice: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="sales-form-group sales-payment-group">
                  <label>Payment Status</label>
                  <select
                    value={formData.paymentStatus}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        paymentStatus: e.target.value,
                      })
                    }
                  >
                    {PAYMENT_OPTIONS.map((option) => (
                      <option key={option}>{option}</option>
                    ))}
                  </select>
                </div>

                {(liveQuantity > 0 ||
                  liveBuyingPrice > 0 ||
                  liveSellingPrice > 0) && (
                  <div className="sales-preview-box">
                    <span>Total Revenue: </span>
                    <b>{formatNumber(liveRevenue)}</b>
                    <span>|</span>
                    <span>Profit: </span>
                    <b className={liveProfit >= 0 ? "green" : "red"}>
                      {formatNumber(liveProfit)}
                    </b>
                  </div>
                )}

                <div className="sales-form-group">
                  <label>Notes</label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) =>
                      setFormData({ ...formData, notes: e.target.value })
                    }
                  />
                </div>

                <button type="submit" className="sales-submit-btn">
                  {editingSale ? "Save Changes" : "Save Sale"}
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default SalesCalculator;