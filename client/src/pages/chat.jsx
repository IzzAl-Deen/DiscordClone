import { useState, useEffect, useRef, } from "react";
import { useNavigate, } from "react-router-dom";
import api from "../services/api";
import socket from "../socket";
import "../styles/chat.css";
import { FaComments, FaDesktop, FaCode, } from "react-icons/fa";
import { FaSignOutAlt } from 'react-icons/fa';
function Chat() {
  const navigate = useNavigate();

  const user =
    JSON.parse(
      localStorage.getItem("user")
    ) || {
      username: "Guest",
    };

  const [channel, setChannel] =
    useState("General");

  const [message, setMessage] =
    useState("");

  const [messages, setMessages] =
    useState([]);

  const [menuOpen, setMenuOpen] =
    useState(false);

  const messagesEndRef =
    useRef(null);

  const channels = [
    {
      name: "General",
      icon: <FaComments />,
    },
    {
      name: "Os Support",
      icon: <FaDesktop />,
    },
    {
      name: "Dev Hub",
      icon: <FaCode />,
    },
    { name: "Random",
      icon: "💬",
    },
    { name: "Music",
      icon: "🎵",
    },
    { name: "Gaming",
      icon: "🎮",
    },
    { name: "Movies",
      icon: "🎬",
    },
    { name: "Sports",
      icon: "⚽",
    },
    { name: "Memes",
      icon: "😂",
    },
    { name: "Announcements",
      icon: "📢",
    }
  ];


  const [members, setMembers] = useState([
    { username: "Alex", online: false },
    { username: "Sarah", online: false },
    { username: "John", online: true },
    { username: "G", online: true },
    { username: "Emily", online: false },
    { username: "Michael", online: true },
    { username: "Jessica", online: false },
    { username: "David", online: true },
    { username: "Sophia", online: false },
    { username: "Daniel", online: true },
  ]);
  const currentChannel =
    channels.find(
      (item) =>
        item.name === channel
    );

  const loadMessages =
    async () => {
      try {
        const res =
          await api.get(
            `/messages/${channel}`
          );

        const formatted =
          res.data.map(
            (msg) => ({
              username:
                msg.sender,
              text: msg.text,
              createdAt:
                msg.createdAt,
            })
          );

        setMessages(
          formatted
        );
      } catch (error) {
        console.log(error);
      }
    };

  useEffect(() => {
    loadMessages();

    socket.on(
      "receive_message",
      (data) => {
        if (
          data.channel ===
          channel
        ) {
          setMessages(
            (prev) => [
              ...prev,
              data,
            ]
          );
        }
      }
    );

    return () => {
      socket.off(
        "receive_message"
      );
    };
  }, [channel]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView(
      {
        behavior:
          "smooth",
      }
    );
  }, [messages]);

  const sendMessage =
    async () => {
      if (
        !message.trim()
      )
        return;

      const newMessage = {
        username:
          user.username,
        text: message,
        channel,
        createdAt:
          new Date(),
      };

      socket.emit(
        "send_message",
        newMessage
      );

      try {
        await api.post(
          "/messages",
          {
            sender:
              user.username,
            channel,
            text: message,
          }
        );
      } catch (error) {
        console.log(error);
      }

      setMessage("");
    };

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <div className="chat-container">

      <div
        className={
          menuOpen
            ? "sidebar sidebar-open"
            : "sidebar"
        }
      >
            <div className="current-user">
          <div className="user-avatar">
            {user.username
              ?.charAt(0)
              .toUpperCase()}
          </div>

          <div className="user-info">
            <strong>
              {
                user.username
              }
            </strong>
          </div>
        </div>


        {channels.map(
          (item) => (
            <div
              key={
                item.name
              }
              className={
                channel ===
                  item.name
                  ? "channel active-channel"
                  : "channel"
              }
              onClick={() => {
                setChannel(
                  item.name
                );

                setMenuOpen(
                  false
                );
              }}
            >
              <span className="channel-icon">
                {
                  item.icon
                }
              </span>

              <span className="channel-text">
                {
                  item.name
                }
              </span>
            </div>
          )
        )}

    
        <button
          className="logout-btn"
          onClick={
            logout
          }
        >
          <span className="logout-icon">
            <FaSignOutAlt />
          </span>
        </button>
      </div>

      <div className="chat-section">

        <div className="chat-header">
          <h3 className="header-title">
            <span className="header-icon">
              {currentChannel?.icon}
            </span>

            <span>
              {channel}
            </span>
          </h3>
        </div>

        <div className="messages">

          {messages.length ===
            0 ? (
            <div className="empty-state">
              <h3>
                Welcome to{" "}
                {
                  channel
                }
              </h3>

              <p>
                Start the
                conversation.
              </p>
            </div>
          ) : (
            messages.map(
              (
                msg,
                index
              ) => (
                <div
                  key={
                    index
                  }
                  className="message"
                >
                  <div className="avatar">
                    {msg.username
                      ?.charAt(
                        0
                      )
                      .toUpperCase()}
                  </div>

                  <div className="message-content">

                    <div className="message-header">

                      <span className="message-user">
                        {
                          msg.username
                        }
                      </span>

                      <span className="message-time">
                        {msg.createdAt
                          ? new Date(
                            msg.createdAt
                          ).toLocaleTimeString(
                            [],
                            {
                              hour:
                                "2-digit",
                              minute:
                                "2-digit",
                            }
                          )
                          : ""}
                      </span>

                    </div>

                    <div className="message-text">
                      {
                        msg.text
                      }
                    </div>

                  </div>
                </div>
              )
            )
          )}

          <div
            ref={
              messagesEndRef
            }
          />
        </div>

        <div className="message-input">

          <input
            type="text"
            placeholder="Type a message..."
            value={message}
            onChange={(
              e
            ) =>
              setMessage(
                e.target.value
              )
            }
            onKeyDown={(
              e
            ) => {
              if (
                e.key ===
                "Enter"
              ) {
                e.preventDefault();
                sendMessage();
              }
            }}
          />

          <button
            className="send-btn"
            onClick={
              sendMessage
            }
          >
            ➜
          </button>

        </div>

      </div>

      <div className="right-sidebar">
        <h3>Members</h3>

        {members.map((user, index) => (
          <div className="member" key={index}>
            <div className="member-avatar">
              {user.username.charAt(0).toUpperCase()}
            </div>

            <div>
              <div className="member-name">
                {user.username}
              </div>

              <div
                className={
                  user.online
                    ? "member-status online"
                    : "member-status offline"
                }
              >
                {user.online ? "Online" : "Offline"}
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}

export default Chat;