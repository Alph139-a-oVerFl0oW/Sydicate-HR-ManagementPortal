import "./OfficeNotices.css";

import Sidebar from "../../components/Sidebar";

import { useEffect, useMemo, useState }
from "react";

import {
  HiOutlineChevronDown,
  HiOutlineEye,
  HiOutlineXMark,
} from "react-icons/hi2";



import {
  getOfficeNotices,
}
from "../../api/officeNoticeApi";

const CATEGORY_OPTIONS = [
  "Urgent",
  "Finance",
  "Holiday",
  "Safety",
  "Bonus",
  "Working Hours",
  "Meeting",
];

function EmployeeOfficeNotices() {

  const [notices, setNotices] =
    useState([]);

  const [viewNotice, setViewNotice] =
    useState(null);

  const [categoryFilter,
    setCategoryFilter] =
    useState("All Categories");

  useEffect(() => {

    fetchNotices();

  }, []);

  const fetchNotices = async () => {

    try {

      const data =
        await getOfficeNotices();

      setNotices(
        Array.isArray(data)
          ? data
          : []
      );

    } catch (error) {

      console.log(error);
    }
  };

  const filteredNotices =
    useMemo(() => {

      let result = [...notices];

      if (
        categoryFilter !==
        "All Categories"
      ) {

        result =
          result.filter(
            (notice) =>
              notice.category ===
              categoryFilter
          );
      }

      result.sort((a, b) => {

        if (
          a.is_pinned !==
          b.is_pinned
        ) {

          return (
            b.is_pinned -
            a.is_pinned
          );
        }

        return (
          new Date(b.created_at) -
          new Date(a.created_at)
        );
      });

      return result;

    }, [notices, categoryFilter]);


  const formatDate =
    (dateValue) => {

      if (!dateValue)
        return "N/A";

      return new Date(
        dateValue
      ).toLocaleDateString(
        "en-US",
        {
          month: "short",
          day: "numeric",
          year: "numeric",
        }
      );
    };

  return (
    <div className="notice-page">

      <Sidebar />

      <main className="notice-main">

        <div className="notice-header">
          <div>
            <h1>
              Office Notices
            </h1>

            <p>
              Company-wide
              announcements
              and notices
            </p>
          </div>
        </div>

        <div className="notice-toolbar">

          <div className="notice-select-wrap">

            <select
              value={
                categoryFilter
              }

              onChange={(e) =>
                setCategoryFilter(
                  e.target.value
                )
              }
            >

              <option>
                All Categories
              </option>

              {
                CATEGORY_OPTIONS.map(
                  (category) => (

                    <option
                      key={category}
                    >
                      {category}
                    </option>

                  )
                )
              }

            </select>

            <HiOutlineChevronDown
              size={18}
              className="notice-select-icon"
            />
          </div>
        </div>

        <div className="notice-list">

          {
            filteredNotices.length > 0
            ? (

              filteredNotices.map(
                (notice) => (

                  <div
                    key={notice.id}

                    className={`notice-card ${
                      notice.is_pinned
                      ? "notice-card-pinned"
                      : ""
                    }`}
                  >

                    <div className="notice-card-body">

                      <div className="notice-card-content">

                        <div className="notice-title-row">

                          <div className="notice-title-wrap">

                            <h3>
                              {notice.title}
                            </h3>

                            <span className="notice-badge">
                              {notice.category}
                            </span>
                          </div>

                          <div className="notice-actions">

                            <button
                              type="button"

                              className="notice-icon-btn"

                              onClick={() =>
                                setViewNotice(
                                  notice
                                )
                              }

                              title="View"
                            >

                              <HiOutlineEye
                                size={19}
                              />

                            </button>

                          </div>
                        </div>

                        <div className="notice-content">

                          {
                            notice.content
                            .split("\n")
                            .map(
                              (
                                line,
                                index
                              ) => (

                                <p
                                  key={index}
                                >
                                  {line}
                                </p>

                              )
                            )
                          }

                        </div>

                        <div className="notice-meta">

                          <span>
                            <strong>
                              By
                            </strong>{" "}

                            {
                              notice.published_by
                            }
                          </span>

                          <span>
                            {
                              formatDate(
                                notice.created_at
                              )
                            }
                          </span>

                        </div>
                      </div>
                    </div>
                  </div>

                )
              )

            ) : (

              <div className="notice-empty">

                <h3>
                  No notices found
                </h3>

              </div>
            )
          }

        </div>

        {
          viewNotice && (

            <div className="notice-modal-overlay">

              <div className="notice-view-modal">

                <div className="notice-modal-header">

                  <h2>
                    Office Notice Details
                  </h2>

                  <button
                    type="button"

                    onClick={() =>
                      setViewNotice(
                        null
                      )
                    }
                  >

                    <HiOutlineXMark
                      size={25}
                    />

                  </button>
                </div>

                <div className="notice-view-box">

                  <div className="notice-view-top">

                    <h3>
                      {viewNotice.title}
                    </h3>

                    <span className="notice-badge">
                      {
                        viewNotice.category
                      }
                    </span>
                  </div>

                  <div className="notice-view-content">

                    {
                      viewNotice.content
                      .split("\n")
                      .map(
                        (
                          line,
                          index
                        ) => (

                          <p
                            key={index}
                          >
                            {line}
                          </p>

                        )
                      )
                    }

                  </div>

                  <div className="notice-view-grid">

                    <div>

                      <h4>
                        Published By
                      </h4>

                      <p>
                        {
                          viewNotice.published_by
                        }
                      </p>

                    </div>

                    <div>

                      <h4>
                        Date
                      </h4>

                      <p>
                        {
                          formatDate(
                            viewNotice.created_at
                          )
                        }
                      </p>

                    </div>


                  </div>

                </div>

              </div>

            </div>
          )
        }

      </main>
    </div>
  );
}

export default EmployeeOfficeNotices;