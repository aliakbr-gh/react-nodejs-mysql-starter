import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { httpClient } from "../api/httpClient";
import useDocumentTitle from "../hooks/useDocumentTitle";

type UserItem = {
  userId: number;
  username: string;
  name: string;
  role: string;
  isActive: boolean;
  lastLogin: string | null;
  createdAt: string;
  updatedAt: string;
};

type UsersResponse = {
  users: UserItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

const Users = () => {
  useDocumentTitle("Users");
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [users, setUsers] = useState<UserItem[]>([]);
  const [pagination, setPagination] = useState<
    UsersResponse["pagination"] | null
  >(null);

  const page = Number(searchParams.get("page") ?? "1") || 1;
  const limit = Number(searchParams.get("limit") ?? "10") || 10;
  const search = searchParams.get("search") ?? "";

  useEffect(() => {
    const fetchUsers = async () => {
      const query = new URLSearchParams({
        page: String(page),
        limit: String(limit),
      });

      if (search) {
        query.set("search", search);
      }

      const response = await httpClient.get<UsersResponse>(
        `/users?${query.toString()}`
      );

      if (response.data) {
        setUsers(response.data.users);
        setPagination(response.data.pagination);
      }
    };

    void fetchUsers();
  }, [page, limit, search]);

  const updateQuery = (updates: Record<string, string | undefined>) => {
    const query = new URLSearchParams(searchParams);

    Object.entries(updates).forEach(([key, value]) => {
      if (value === undefined || value === "") {
        query.delete(key);
      } else {
        query.set(key, value);
      }
    });

    navigate(`/users?${query.toString()}`);
  };

  return (
    <div>
      <h2>Users</h2>
      <div>
        <Link to="/users/create">Create User</Link>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const formData = new FormData(form);
          const value = String(formData.get("search") ?? "").trim();
          updateQuery({
            search: value || undefined,
            page: "1",
          });
        }}
      >
        <label htmlFor="search">Search</label>
        <input
          id="search"
          name="search"
          defaultValue={search}
          placeholder="Search by name or username"
        />
        <button type="submit">Search</button>
        {search && (
          <button
            type="button"
            onClick={() => updateQuery({ search: undefined, page: "1" })}
          >
            Clear
          </button>
        )}
        <label htmlFor="limit">Per page</label>
        <select
          id="limit"
          value={String(limit)}
          onChange={(e) =>
            updateQuery({
              limit: e.target.value,
              page: "1",
            })
          }
        >
          {[5, 10, 20, 50, 100].map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      </form>
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Username</th>
            <th>Name</th>
            <th>Role</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.userId}>
              <td>{user.userId}</td>
              <td>{user.username}</td>
              <td>{user.name}</td>
              <td>{user.role}</td>
              <td>{user.isActive ? "Active" : "Inactive"}</td>
              <td>
                <button
                  type="button"
                  onClick={() => navigate(`/users/${user.userId}/edit`)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/users/${user.userId}/delete`)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {pagination && (
        <div>
          <button
            type="button"
            disabled={pagination.page <= 1}
            onClick={() => {
              updateQuery({ page: String(pagination.page - 1) });
            }}
          >
            Previous
          </button>
          <span>
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <button
            type="button"
            disabled={pagination.page >= pagination.totalPages}
            onClick={() => {
              updateQuery({ page: String(pagination.page + 1) });
            }}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default Users;
