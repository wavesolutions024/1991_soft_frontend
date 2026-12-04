import { useContext, useEffect, useState } from "react";
import "./ClientForm.scss";
import { api } from "../../Api";
import { validateClient } from "../../validate/Client";
import { toast } from "react-toastify";
import Loader from "../Loader/Loader";
import { MdModeEditOutline } from "react-icons/md";
import { MdDelete } from "react-icons/md";
import { useNavigate, useSearchParams } from "react-router-dom";
import { UserContext } from "../../Context";
import vipTag from "../../assets/VIP.png";
import semivipTag from "../../assets/SEMIvIP.png";
import Table_Comp from "../table/Table_Comp";

const initialFormData = {
  username: "",
  name: "",
  email: "",
  mobileno: "",
  gender: "",
  address: "",
  tattooArtist: "",
  clientType: "",
  referallName: "",
  dob: "",
  paymentType: "",
  tattoodetails: "",
  inch: "",
  price: "",
  backDateEntry: "",
  serviceType:""
};

const ClientForm = () => {
  const [tattooImage, setTattooImage] = useState(null);
  const [loader, setLoader] = useState(false);
  const [error, setError] = useState({});
  const [artists, setArtists] = useState();
  const popup = localStorage.getItem("modal");
  const [clients, setClients] = useState();
  const [clientList, setClientsList] = useState();
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState(initialFormData);
  const [submitted, setSubmitted] = useState(false);
  const [fileSelected, setFileSelected] = useState(false);
  const navigate = useNavigate();
  const [searchparams] = useSearchParams();
  const [search, setSearch] = useState();
  const { userData } = useContext(UserContext);
  const clientid = searchparams.get("id");
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: "",
    totalPages: "",
  });
  const [vipFilter, setVipFilter] = useState("");

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    if (error[name]) {
      setError((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setTattooImage(file);
    setFileSelected(!!file);
  };

  const handleVipFilterChange = (e) => {
    setVipFilter(e.target.value);
    // reset to page 1 whenever the filter changes, so you don't land on an empty page
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleReset = () => {
    setFormData(() => ({
      name: "",
      email: "",
      mobileno: "",
      gender: "",
      address: "",
      clientType: "",
      referallName: "",
      dob: "",
      paymentType: "",
      tattoodetails: "",
      inch: "",
      price: "",
      backDateEntry: "",
      username: userData?.username,
      tattooArtist: userData?.artistName,
    }));

    setFileSelected(false);
    setSubmitted(false);
  };

  const openModal = () => {
    localStorage.setItem("modal", true);

    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    localStorage.removeItem("modal");
    navigate("/cleints");
  };

  useEffect(() => {
    if (popup || clientid) {
      setShowModal(true);
    }
  }, [popup]);

  // get all clients

  const getAllClient = async () => {
    try {
      setLoader(true);
      const queryParam = search ? `&query=${encodeURIComponent(search)}` : "";

      let vipParam = "";
      if (vipFilter === "VIP") {
        vipParam = "&vip=true";
      } else if (vipFilter === "SemiVIP") {
        vipParam = "&semiVip=true";
      }

      const response = await api.get(
        `api/client/getAllClients?page=${pagination.current}&size=${pagination.pageSize}${queryParam}${vipParam}`,
      );
      const dropResponse = await api.get(`api/client/getAllClientsDropdown`);

      if (response.status === 200) {
        if (response?.data?.data?.length === 0) {
          setClients();
        }

        const data = response?.data?.data?.map((item, index) => ({
          id: item.id,
          date: item?.backDateEntry?.split(" ")[0],
          name: item.name,
          number:
            userData?.role === "Admin"
              ? item.mobileno
              : `${item?.mobileno.slice(0, 5)}*****`,
          clientType: item?.clientType,
          referallName: item?.referallName,
          tattoodetails: item?.tattoodetails,
          tattooArtist: item?.tattooArtist,
          paymentType: item?.paymentType,
          inch: item?.inch,
          price: item?.price,
          messageStatus: item?.messageStatus,
          serviceType:item?.serviceType
        }));

        setClients(data || []);

        setPagination((prev) => ({
          ...prev,
          total: response?.data?.pagination?.total,
          totalPages: response?.data?.pagination?.totalPages,
        }));
      }

      if (dropResponse.status === 200) {
        setClientsList(dropResponse?.data?.data);
      }
    } catch (error) {
      console.log(error.response);
    } finally {
      setLoader(false);
    }
  };

  const getAllArtists = async () => {
    try {
      const response = await api.get(`api/artists/getAllArtists`);

      setArtists(response?.data?.data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validateClient(formData);
    setError(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    try {
      setLoader(true);
      const formdata = new FormData();
      formdata.append("clients", JSON.stringify(formData));
      formdata.append("tattooImage", tattooImage);

      let phone = formData.mobileno.replace(/\D/g, "");

      // Add India country code if not present
      if (phone.length === 10) {
        phone = `91${phone}`;
      }

            const message = `
            Hello ${formData.name},

           🎨 Tattoo Enquiry Details

           👤 Name: ${formData.name}
           📧 Email: ${formData.email}
           📱 Mobile: ${formData.mobileno}
           ⚧ Gender: ${formData.gender}
          📍 Address: ${formData.address}

          🖋 Tattoo Details: ${formData.tattoodetails}
         📏 Size: ${formData.inch}
          Store Location :https://maps.app.goo.gl/68YjtnccZhTg1Scz6

      Instagram
      � :https://www.instagram.com/1991tattoos?igsh=cDFyM3BucDI5cjM=
      Mob: 9881742686.

      Thank you for visiting 1991 Tattoo Studio.
      `;

      let response;
      if (clientid) {
        response = await api.put(
          `api/client/editClient?clientId=${clientid}`,
          formdata,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          },
        );
      } else {
        response = await api.post("api/client/add", formdata, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });
      }

      if (response.status === 200) {
        setShowModal(false);
        setSubmitted(true);
        localStorage.removeItem("modal");
        handleReset();
        if (clientid) {
          toast.success("Client Updated successfully");
        } else {
          toast.success("Client added successfully");
        }

        getAllClient();
        navigate("/cleints");
        const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(
          message,
        )}`;
        window.open(whatsappUrl, "_blank");
      }
    } catch (error) {
      console.log(error.response);
      const errorDe = error.response;
      if (
        errorDe?.data?.message ===
        "Duplicate entry 'ketandudka566123@gmail.com' for key 'clients.email'"
      ) {
        setError({
          email: errorDe?.data?.message,
        });
      }

      if (errorDe) {
        toast.error(errorDe?.data?.message);
      }
    } finally {
      setLoader(false);
    }
  };

  const editClient = (id) => {
    navigate(`/cleints?id=${id}`);
  };

  const getClientById = async (id) => {
    try {
      const response = await api.get(`api/client/getClientById?id=${id}`);
      const data = response?.data?.data;
      console.log(data);
      setFormData((prev) => ({
        ...prev,
        name: data.name,
        email: data.email,
        mobileno: data.mobileno,
        gender: data.gender,
        address: data.address,
        tattooArtist: data.tattooArtist,
        clientType: data.clientType,
        referallName: data.referallName,
        dob: data.dob,
        paymentType: data.paymentType,
        tattoodetails: data.tattoodetails,
        inch: data.inch,
        backDateEntry: data.backDateEntry?.split(" ")[0],
        price: data.price,
      }));
      console.log(data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      await getAllArtists();
    };

    fetchData();
  }, []);

  useEffect(() => {
    if (userData) {
      setFormData((prev) => ({
        ...prev,
        username: userData?.username,
        tattooArtist: userData?.artistName,
      }));
    }
  }, []);

  useEffect(() => {
    const fetchConsent = async () => {
      if (pagination.current || pagination.pageSize || search || vipFilter) {
        await getAllClient();
      }
    };

    fetchConsent();
  }, [pagination.current, pagination.pageSize, search, vipFilter]);

  useEffect(() => {
    const getClient = async () => {
      if (clientid) {
        await getClientById(clientid);
      }
    };
    getClient();
  }, [searchparams]);

  // delete client

  const deleteClient = async (id) => {
    try {
      if (!id) {
        toast.error("Id is required");
        return;
      }

      const confirm = window.confirm("Are you sure want to delete this client");

      if (!confirm) return;

      const response = await api.delete(`api/client/deleteClient?id=${id}`);

      if (response.status === 200) {
        toast.success("Deleted Successfully");
        getAllClient();
      }
    } catch (error) {
      console.log(error);
      if (error.response) {
        toast.error(error?.response?.data?.message);
      }
    }
  };

  const handleExport = async () => {
    try {
      setLoader(true);

      const response = await api.get("api/client/exportClientExcel", {
        responseType: "blob",
      });

      // Create Excel Blob
      const blob = new Blob([response.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });

      // Create download URL
      const url = window.URL.createObjectURL(blob);

      // Create download link
      const link = document.createElement("a");
      link.href = url;
      link.download = "clients_export.xlsx";

      // Trigger download
      document.body.appendChild(link);
      link.click();

      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast.success("Clients exported successfully");
    } catch (error) {
      console.error("Export error:", error);

      let message = "Export failed";

      // Because responseType is blob, backend errors also come as Blob
      if (error?.response?.data instanceof Blob) {
        try {
          const text = await error.response.data.text();
          const data = JSON.parse(text);

          message = data?.message || message;
        } catch (e) {
          console.error("Error parsing response:", e);
        }
      } else {
        message = error?.response?.data?.message || message;
      }

      toast.error(message);
    } finally {
      setLoader(false);
    }
  };

  const columns = [
    {
      title: "Date",
      dataIndex: "date",
      key: "date",
      width: "10%",
    },
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      width: "15%",
    },
    {
      title: "Phone",
      dataIndex: "number",
      key: "number",
      width: "10%",
    },
    {
      title: "Client Type",
      dataIndex: "clientType",
      key: "clientType",
    },
    {
      title: "Referral Person",
      dataIndex: "referallName",
      key: "referallName",
    },
     {
      title: "Service Type",
      dataIndex: "serviceType",
      key: "serviceType",
    },
    {
      title: "Tattoo Details",
      dataIndex: "tattoodetails",
      key: "tattoodetails",
    },
    {
      title: "Tattoo Artist",
      dataIndex: "tattooArtist",
      key: "tattooArtist",
    },
    {
      title: "Payment Method",
      dataIndex: "paymentType",
      key: "paymentType",
    },
    {
      title: "Tattoo Inch",
      dataIndex: "inch",
      key: "inch",
    },
    {
      title: "Tattoo Price",
      dataIndex: "price",
      key: "price",
    },
    {
      title: "Message Status",
      dataIndex: "messageStatus",
      key: "messageStatus",
    },
    {
      title: "Action",
      dataIndex: "action",
      key: "action",

      render: (_, client) => (
        <div>
          <span
            style={{ cursor: "pointer", marginRight: "15px" }}
            onClick={() => editClient(client.id)}
          >
            <MdModeEditOutline />
          </span>
          <span
            style={{ cursor: "pointer" }}
            onClick={() => deleteClient(client.id)}
          >
            <MdDelete />
          </span>
        </div>
      ),
    },
  ];

  const handleChange = (paginationConfig) => {
    setPagination((prev) => ({
      ...prev,
      current: paginationConfig.current,
      pageSize: paginationConfig.pageSize,
    }));
  };

  return (
    <>
      {loader && <Loader />}
      <div className="client-form-container">
        <div className="table-page-header">
          <div>
            <h1>Client Management</h1>
            <p>
              Review the client directory here. Click “Add New Client” to open
              the registration form.
            </p>
          </div>
          <div class="btn_list">
            <button
              className="add-client-btn"
              type="button"
              onClick={openModal}
            >
              Add New Client
            </button>
            {userData?.role === "Admin" && (
              <button
                className="add-client-btn"
                type="button"
                onClick={handleExport}
              >
                Export data
              </button>
            )}
          </div>
        </div>

        {submitted && (
          <div className="success-message">✓ Client added successfully!</div>
        )}
        <div class="fil_section">
          <div class="search_input">
            <label>Search Client</label>
            <input
              type="search"
              placeholder="Enter Client Name / Number"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div class="drp">
            <label>VIP/SemiVIP</label>
            <select
              name="gender"
              value={vipFilter}
              onChange={handleVipFilterChange}
            >
              <option value="" style={{ color: "black" }}>
                Select Type
              </option>
              <option value="VIP" style={{ color: "black" }}>
                VIP
              </option>
              <option value="SemiVIP" style={{ color: "black" }}>
                SemiVIP
              </option>
            </select>
          </div>
        </div>
        {/* <div className="client-table-wrapper">
          <table className="client-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Name</th>
                <th>Phone</th>

                <th>Client Type</th>
                <th>Referral Person</th>
                <th>Tattoo Details</th>
                <th>Tattoo Artist</th>
              
                <th>Payment Method</th>
                <th>Gender</th>
                <th>Tattoo Inch</th>
                <th>Tattoo Price</th>

                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {clients ? (
                clients.map((client) => (
                  <tr key={client.id}>
                    <td>{client?.backDateEntry?.split(" ")[0]}</td>
                    <td style={{ position: "relative" }}>
                      {client.name}
                      {client?.VIP === 1 && (
                        <span style={{ position: "absolute", top: "0" }}>
                          <img style={{ width: "30px" }} src={vipTag} alt="" />
                        </span>
                      )}

                      {client?.semiVIP === 1 && (
                        <span style={{ position: "absolute", top: "0" }}>
                          <img
                            style={{ width: "30px" }}
                            src={semivipTag}
                            alt=""
                          />
                        </span>
                      )}
                    </td>
                    <td>
                      {userData?.role === "Admin"
                        ? client?.mobileno
                        : `${client?.mobileno.slice(0, 5)}*****`}
                    </td>
                   
                    <td>{client.clientType}</td>
                    <td>{client.referallName}</td>
                    <td width="250px">{client.tattoodetails}</td>
                    <td>{client.tattooArtist}</td>
                   
                    <td>{client.paymentType}</td>
                    <td>{client.gender}</td>
                    <td>{client.inch}</td>
                    <td>{client.price}</td>
                  
                    <td style={{}}>
                      <span
                        style={{ cursor: "pointer", marginRight: "15px" }}
                        onClick={() => editClient(client.id)}
                      >
                        <MdModeEditOutline />
                      </span>
                      <span
                        style={{ cursor: "pointer" }}
                        onClick={() => deleteClient(client.id)}
                      >
                        <MdDelete />
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <p style={{ padding: "10px" }}>Data not found</p>
              )}
            </tbody>
          </table>
          {clients?.length > 0 && (
            <div className="custom-pagination">
              <span className="pagination-summary">
                Total {clients?.length} items
              </span>

              <div className="pagination-controls">
                <button
                  className="pagination-btn"
                  onClick={() =>
                    setPagination((prev) => ({
                      ...prev,
                      page: Math.max(prev.page - 1, 1),
                    }))
                  }
                  disabled={pagination.page === 1}
                  type="button"
                >
                  Previous
                </button>

                {Array.from(
                  { length: pagination.totalPages },
                  (_, index) => index + 1,
                ).map((page) => (
                  <button
                    key={page}
                    className={`pagination-btn ${page === pagination.page ? "active" : ""}`}
                    onClick={() => setPagination((prev) => ({ ...prev, page }))}
                    type="button"
                  >
                    {page}
                  </button>
                ))}

                <button
                  className="pagination-btn"
                  onClick={() =>
                    setPagination((prev) => ({
                      ...prev,
                      page: Math.min(prev.page + 1, pagination.total),
                    }))
                  }
                  disabled={pagination.page === pagination.totalPages}
                  type="button"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div> */}

        <div class="client-table-wrapper">
          <Table_Comp
            columns={columns}
            data={clients}
            pagination={pagination}
            handlechange={handleChange}
          />
        </div>

        {(showModal || clientid) && (
          <div className="modal-overlay">
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                className="modal-close"
                onClick={closeModal}
              >
                ×
              </button>

              <div className="form-header">
                <div class="heading">
                  <h1>New Client Registration</h1>
                  <p>
                    Please fill in your information to register a new client.
                  </p>
                </div>
                <div className="form-group">
                  <label style={{ color: "red" }}>Back Date Entry</label>
                  <input
                    style={{ borderColor: "red" }}
                    type="date"
                    name="backDateEntry"
                    value={formData.backDateEntry}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              {Object.keys(error).length > 0 && (
                <div className="error-message">
                  Please fix the highlighted fields before submitting.
                </div>
              )}

              {submitted && (
                <div className="success-message">
                  ✓ Form submitted successfully!
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="form-section">
                  <h2 className="section-title">Personal Information</h2>

                  <div className="form-row">
                    <div className="form-group">
                      <label>
                        Full Name
                        <span className="required">*</span>
                      </label>
                      <input
                        type="text"
                        name="name"
                        placeholder="John Doe"
                        value={formData.name}
                        onChange={handleInputChange}
                      />
                      {error.name && (
                        <small className="field-error">{error.name}</small>
                      )}
                    </div>
                    <div className="form-group">
                      <label>
                        Phone Number
                        <span className="required">*</span>
                      </label>
                      <input
                        type="number"
                        name="mobileno"
                        placeholder="+1 (555) 000-0000"
                        value={formData.mobileno}
                        onChange={handleInputChange}
                      />
                      {error.mobileno && (
                        <small className="field-error">{error.mobileno}</small>
                      )}
                    </div>
                  </div>

                  <div className="form-row">
                    {/* <div className="form-group">
                      <label>Email</label>
                      <input
                        type="email"
                        name="email"
                        placeholder="john@example.com"
                        value={formData.email}
                        onChange={handleInputChange}
                      />
                      {error.email && (
                        <small className="field-error">{error.email}</small>
                      )}
                    </div> */}
                    <div className="form-group">
                      <label>
                        Gender
                        <span className="required">*</span>
                      </label>
                      <select
                        name="gender"
                        value={formData.gender}
                        onChange={handleInputChange}
                      >
                        <option value="" style={{ color: "black" }}>
                          Select Gender
                        </option>
                        <option value="Male" style={{ color: "black" }}>
                          Male
                        </option>
                        <option value="Female" style={{ color: "black" }}>
                          Female
                        </option>
                        <option value="Other" style={{ color: "black" }}>
                          Other
                        </option>
                      </select>
                      {error.gender && (
                        <small className="field-error">{error.gender}</small>
                      )}
                    </div>
                    <div className="form-group">
                      <label>
                        Date of Birth
                        <span className="required">*</span>
                      </label>
                      <input
                        type="date"
                        name="dob"
                        value={formData.dob}
                        onChange={handleInputChange}
                      />
                      {error.dob && (
                        <small className="field-error">{error.dob}</small>
                      )}
                    </div>
                  </div>
                </div>

                <div className="form-section">
                  <h2 className="section-title">Additional Details</h2>

                  <div className="form-row">
                    <div className="form-group">
                      <label>
                        Address
                        <span className="optional">(Optional)</span>
                      </label>
                      <input
                        type="text"
                        name="address"
                        placeholder="123 Main Street, City, State, ZIP"
                        value={formData.address}
                        onChange={handleInputChange}
                      />
                    </div>

                    <div className="form-group">
                      <label>
                        Service Type
                        <span className="required">*</span>
                      </label>

                      <select
                        name="serviceType"
                        value={formData.serviceType}
                        onChange={handleInputChange}
                      >
                        <option value="" style={{ color: "black" }}>
                          Select Type
                        </option>

                        <option
                          value="Permanent Tattoo"
                          style={{ color: "black" }}
                        >
                          Permanent Tattoo
                        </option>

                        <option
                          value="Temporary Tattoo"
                          style={{ color: "black" }}
                        >
                          Temporary Tattoo
                        </option>

                        <option value="Piercing" style={{ color: "black" }}>
                          Piercing
                        </option>

                        <option
                          value="Tattoo Removal"
                          style={{ color: "black" }}
                        >
                          Tattoo Removal
                        </option>
                      </select>
                         {error.serviceType && (
                        <small className="field-error">
                          {error.serviceType}
                        </small>
                      )}
                    </div>
                  </div>

                  <div class="form-row">
                    <div className="form-group">
                      <label>
                        Client Type
                        <span className="required">*</span>
                      </label>
                      <select
                        name="clientType"
                        value={formData.clientType}
                        onChange={handleInputChange}
                      >
                        <option value="" style={{ color: "black" }}>
                          Select Type
                        </option>
                        <option value="Walk in" style={{ color: "black" }}>
                          Walk in
                        </option>
                        <option value="Instragram" style={{ color: "black" }}>
                          Instragram
                        </option>
                        <option value="Google" style={{ color: "black" }}>
                          Google
                        </option>
                        <option value="Regular" style={{ color: "black" }}>
                          Regular
                        </option>
                        <option value="Referal" style={{ color: "black" }}>
                          Referal
                        </option>
                      </select>
                      {error.clientType && (
                        <small className="field-error">
                          {error.clientType}
                        </small>
                      )}
                    </div>

                    <div className="form-group">
                      <label>Referral</label>
                      <input
                        type="text"
                        name="referallName"
                        list="clientListOptions"
                        placeholder="Search or type referral name"
                        value={formData.referallName}
                        onChange={handleInputChange}
                        autoComplete="off"
                      />
                      <datalist id="clientListOptions">
                        {clientList &&
                          clientList.map((item, index) => (
                            <option key={index} value={item?.name} />
                          ))}
                      </datalist>

                      {error.referalName && (
                        <small className="field-error">
                          {error.referalName}
                        </small>
                      )}
                    </div>
                  </div>
                </div>

                <div className="form-section">
                  <h2 className="section-title">Tattoo Information</h2>

                  <div
                    className={
                      userData?.role !== "Admin" ? "form-row full" : "form-row"
                    }
                  >
                    <div className="form-group">
                      <label>
                        Tattoo Details
                        <span className="required">*</span>
                      </label>
                      <input
                        type="text"
                        name="tattoodetails"
                        placeholder="123 Main Street, City, State, ZIP"
                        value={formData.tattoodetails}
                        onChange={handleInputChange}
                      />
                      {error.tattoodetails && (
                        <small className="field-error">
                          {error.tattoodetails}
                        </small>
                      )}
                    </div>
                    {userData?.role === "Admin" && (
                      <div className="form-group">
                        <label>
                          Select Artist
                          <span className="required">*</span>
                        </label>
                        <select
                          name="tattooArtist"
                          value={formData.tattooArtist}
                          onChange={handleInputChange}
                        >
                          <option style={{ color: "black" }}>
                            Select Artist
                          </option>
                          {artists &&
                            artists?.map((item, index) => (
                              <option
                                style={{ color: "black" }}
                                key={index}
                                value={item.artistName}
                              >
                                {item.artistName}
                              </option>
                            ))}
                        </select>

                        {error.tattoodetails && (
                          <small className="field-error">
                            {error.tattoodetails}
                          </small>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* <div className="form-section">
                  <h2 className="section-title">Tattoo Image</h2>

                  <div className="form-row full">
                    <div className="form-group">
                      <label>Upload Consent Form</label>
                      <div className="file-upload">
                        <label
                          htmlFor="consent-file"
                          className={fileSelected ? "file-selected" : ""}
                        >
                          {fileSelected
                            ? "✓ File Selected"
                            : "📎 Upload Tattoo Image"}
                        </label>
                        <input
                          type="file"
                          id="consent-file"
                          name="tattooImage"
                          onChange={handleFileChange}
                          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                        />
                        {fileSelected && tattooImage && (
                          <div className="file-name">{tattooImage.name}</div>
                        )}
                      </div>
                    </div>
                  </div>
                </div> */}

                <div className="form-section">
                  <h2 className="section-title">Additional Details</h2>

                  <div className="form-row three-cols">
                    <div className="form-group">
                      <label>Tattoo Inch</label>
                      <input
                        type="text"
                        name="inch"
                        placeholder="Tattoo Inch"
                        value={formData.inch}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="form-group">
                      <label>Tattoo Price</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        name="price"
                        placeholder="Tattoo Price"
                        value={formData.price}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            price: e.target.value.replace(/\D/g, ""),
                          })
                        }
                      />
                      {error.price && (
                        <small className="field-error">{error.price}</small>
                      )}
                    </div>
                    <div className="form-group">
                      <label>
                        Payment Method
                        <span className="required">*</span>
                      </label>
                      <select
                        name="paymentType"
                        value={formData.paymentType}
                        onChange={handleInputChange}
                      >
                        <option value="" style={{ color: "black" }}>
                          Select Payment Method
                        </option>

                        <option value="Cash" style={{ color: "black" }}>
                          Cash
                        </option>
                        <option value="Card" style={{ color: "black" }}>
                          Card
                        </option>
                        <option value="UPI" style={{ color: "black" }}>
                          UPI
                        </option>
                      </select>

                      {error.paymentType && (
                        <small className="field-error">
                          {error.paymentType}
                        </small>
                      )}
                    </div>
                  </div>
                </div>

                <div className="form-actions">
                  <button
                    type="button"
                    className="reset-btn"
                    onClick={handleReset}
                  >
                    Clear Form
                  </button>
                  <button type="submit" className="submit-btn">
                    Submit Registration
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default ClientForm;
