import "./SalesCalculator.css";
import Sidebar from "../../components/Sidebar";
import { useEffect, useMemo, useState } from "react";
import {
  HiOutlinePlus,
  HiOutlinePencil,
  HiOutlineTrash,
  HiOutlineXMark,
  HiOutlineCurrencyDollar,
  HiOutlineShoppingCart,
  HiOutlineArrowTrendingUp,
  HiOutlineArrowTrendingDown,
} from "react-icons/hi2";

const PAYMENT_OPTIONS = ["Received", "Pending"];

const getStoredSales = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem("salesRecords"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const formatNumber = (value) => {
  const number = Number(value) || 0;
  return number.toLocaleString("en-US");
};

function SalesCalculator() {
  const [sales, setSales] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingSale, setEditingSale] = useState(null);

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
    setSales(getStoredSales());
  }, []);

  const saveSales = (updatedSales) => {
    setSales(updatedSales);
    localStorage.setItem("salesRecords", JSON.stringify(updatedSales));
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
      sale.quantity ?? sale.qty ?? sale.productQty ?? 0
    );
    const buyingPrice = Number(
      sale.buyingPrice ?? sale.buyPrice ?? sale.buying_price ?? 0
    );
    const sellingPrice = Number(
      sale.sellingPrice ?? sale.sellPrice ?? sale.selling_price ?? 0
    );

    const totalRevenue =
      sale.totalRevenue !== undefined
        ? Number(sale.totalRevenue)
        : quantity * sellingPrice;

    const profit =
      sale.profit !== undefined
        ? Number(sale.profit)
        : quantity * (sellingPrice - buyingPrice);

    const paymentStatus = sale.paymentStatus || sale.payment || "Pending";

    const receivedAmount =
      sale.receivedAmount !== undefined
        ? Number(sale.receivedAmount)
        : paymentStatus === "Received"
        ? totalRevenue
        : 0;

    return {
      id: sale.id || Date.now(),
      productName: sale.productName || sale.product || "",
      quantity,
      buyingPrice,
      sellingPrice,
      saleDate: sale.saleDate || sale.date || "",
      paymentStatus,
      totalRevenue,
      profit,
      receivedAmount,
      notes: sale.notes || "",
    };
  };

  const normalizedSales = useMemo(() => {
    return sales.map(normalizeSale);
  }, [sales]);

  const totals = useMemo(() => {
    return normalizedSales.reduce(
      (acc, sale) => {
        acc.totalRevenue += Number(sale.totalRevenue) || 0;
        acc.totalProfit += Number(sale.profit) || 0;
        acc.totalReceived +=
          String(sale.paymentStatus).toLowerCase() === "received"
            ? Number(sale.receivedAmount) || 0
            : 0;
        acc.totalPending +=
          String(sale.paymentStatus).toLowerCase() === "pending"
            ? Number(sale.totalRevenue) || 0
            : 0;
        return acc;
      },
      {
        totalRevenue: 0,
        totalProfit: 0,
        totalReceived: 0,
        totalPending: 0,
      }
    );
  }, [normalizedSales]);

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

  const handleDelete = (saleId) => {
    const confirmed = window.confirm("Delete this sale record?");
    if (!confirmed) return;

    const updated = sales.filter((sale) => String(sale.id) !== String(saleId));
    saveSales(updated);
  };

  const closeModal = () => {
    setShowModal(false);
    resetForm();
  };

  const handleSubmit = (e) => {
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

    const totalRevenue = quantity * sellingPrice;
    const profit = quantity * (sellingPrice - buyingPrice);
    const receivedAmount =
      formData.paymentStatus === "Received" ? totalRevenue : 0;

    const payload = {
      id: editingSale ? editingSale.id : Date.now(),
      productName: formData.productName.trim(),
      quantity,
      buyingPrice,
      sellingPrice,
      saleDate: formData.saleDate,
      paymentStatus: formData.paymentStatus,
      totalRevenue,
      profit,
      receivedAmount,
      notes: formData.notes.trim(),
    };

    const updatedSales = editingSale
      ? sales.map((sale) =>
          String(sale.id) === String(editingSale.id) ? payload : sale
        )
      : [...sales, payload];

    saveSales(updatedSales);
    closeModal();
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
              <p>TOTAL REVENUE</p>
              <h3>{formatNumber(totals.totalRevenue)}</h3>
            </div>
            <div className="sales-stat-icon blue">
              <HiOutlineCurrencyDollar size={24} />
            </div>
          </div>

          <div className="sales-stat-card">
            <div>
              <p>PROFIT / LOSS</p>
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
              <p>RECEIVED</p>
              <h3 className="green">{formatNumber(totals.totalReceived)}</h3>
            </div>
            <div className="sales-stat-icon green">
              <HiOutlineShoppingCart size={24} />
            </div>
          </div>

          <div className="sales-stat-card">
            <div>
              <p>PENDING</p>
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
                {normalizedSales.length > 0 ? (
                  normalizedSales.map((sale, index) => (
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