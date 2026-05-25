import "./ProfileModal.css";
import { useAuth }
from "../context/AuthContext";
import { createPortal } from "react-dom";
import {
  HiOutlineXMark,
  HiOutlineEye,
  HiOutlineEyeSlash,
  HiOutlineBookmarkSquare,
} from "react-icons/hi2";

import { useState } from "react";

function ProfileModal({
  currentUser,
  closeModal,
}) {
  const { setCurrentUser } =
  useAuth();
  const [showPassword, setShowPassword] =
    useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);
  const [showVerifyModal, setShowVerifyModal] =
    useState(false);

  const [currentUsername, setCurrentUsername] =
    useState("");

  const [currentPassword, setCurrentPassword] =
    useState("");
  const [fullName, setFullName] =
        useState(currentUser?.name || "");

  const [email, setEmail] =
        useState(currentUser?.email || "");

  const [newPassword, setNewPassword] =
        useState("");

  const [confirmPassword, setConfirmPassword] =
        useState("");
  const handleSaveChanges = async () => {

        if (
            currentUsername !== currentUser.username
        ) {
            alert("Incorrect username");
            return;
        }

        if (
            newPassword &&
            newPassword !== confirmPassword
        ) {
            alert("Passwords do not match");
            return;
        }

        if (
            newPassword &&
            newPassword.length < 6
        ) {
            alert(
            "Password must be at least 6 characters"
            );
            return;
        }

        try {

            const response =
            await fetch(
                "http://localhost:5001/api/profile/update-profile",
                {
                    method: "PUT",
                    headers: {
                        "Content-Type":
                        "application/json",
                    },
                    body: JSON.stringify({

                        userId:
                            currentUser.id,

                        fullName,

                        email,

                        newPassword,

                        currentUsername,

                        currentPassword,
                    }),
                }
            );

            const data =
                await response.json();

            if (!response.ok) {
                alert(data.message);
                return;
            }

            const updatedUser = {
                ...currentUser,
                name: fullName,
                email: email,
            };

            localStorage.setItem(
                "user",
                JSON.stringify(updatedUser)
            );

            setCurrentUser(updatedUser);

            setNewPassword("");
            setConfirmPassword("");
            setShowVerifyModal(false);

            alert(
                "Changes saved successfully"
            );

            closeModal();

        } catch (error) {

            console.log(error);

            alert("Failed to save changes");
        }
    };
  return createPortal(
     <div className="profile-modal-overlay">

      <div className="profile-modal" autoComplete="off">

        <button
          className="profile-close-btn"
          onClick={closeModal}
        >
          <HiOutlineXMark size={26} />
        </button>

        <h2 className="profile-modal-title">
          Account Details
        </h2>

        <div className="profile-modal-field">

          <label>
            Username (fixed)
          </label>

          <input
            type="text"
            value={currentUser?.username || ""}
            disabled
          />

        </div>

        <div className="profile-modal-field">

          <label>
            Full Name
          </label>

        <input
        type="text"
        value={fullName}
        onChange={(e) =>
            setFullName(e.target.value)
        }
        />

        </div>

        <div className="profile-modal-field">

          <label>
            Email Address
          </label>

            <input
            type="email"
            value={email}
            onChange={(e) =>
                setEmail(e.target.value)
            }
            />

        </div>

        <div className="profile-divider" />

        <p className="profile-password-note">
          Leave password fields blank
          to keep current password
        </p>

        <div className="profile-modal-field">

          <label>
            New Password
          </label>

          <div className="profile-password-input">

        <input
        type={
            showPassword
            ? "text"
            : "password"
        }
        placeholder="Min. 6 characters"
        value={newPassword}
        autoComplete="new-password"
        onChange={(e) =>
            setNewPassword(e.target.value)
        }
        />

            <button
              type="button"
              onClick={() =>
                setShowPassword(
                  !showPassword
                )
              }
            >
              {
                showPassword
                  ? <HiOutlineEyeSlash />
                  : <HiOutlineEye />
              }
            </button>

          </div>

        </div>

        <div className="profile-modal-field">

          <label>
            Confirm Password
          </label>

          <div className="profile-password-input">

        <input
        type={
            showConfirmPassword
            ? "text"
            : "password"
        }
        placeholder="Repeat new password"
        value={confirmPassword}
        onChange={(e) =>
            setConfirmPassword(e.target.value)
        }
        />

            <button
              type="button"
              onClick={() =>
                setShowConfirmPassword(
                  !showConfirmPassword
                )
              }
            >
              {
                showConfirmPassword
                  ? <HiOutlineEyeSlash />
                  : <HiOutlineEye />
              }
            </button>

          </div>

        </div>

        <button
            className="profile-save-btn"
            onClick={() =>
                setShowVerifyModal(true)
            }
        >

          <HiOutlineBookmarkSquare
            size={22}
          />

          <span>
            Save Changes
          </span>

        </button>

      </div>

    {
    showVerifyModal && (

        <div className="verify-modal-overlay">

        <div className="verify-modal">

            <h3>
            Verify Identity
            </h3>

            <p>
            Enter current username and password
            </p>

            <input
            type="text"
            placeholder="Current Username"
            value={currentUsername}
            onChange={(e) =>
                setCurrentUsername(e.target.value)
            }
            />

            <input
            type="password"
            placeholder="Current Password"
            value={currentPassword}
            onChange={(e) =>
                setCurrentPassword(e.target.value)
            }
            />

            <div className="verify-actions">

            <button
                onClick={() =>
                setShowVerifyModal(false)
                }
            >
                Cancel
            </button>

            <button
                onClick={handleSaveChanges}
            >
                Confirm
            </button>

            </div>

        </div>

        </div>

    )
    }

    </div>,

    document.body
   );
}

export default ProfileModal;