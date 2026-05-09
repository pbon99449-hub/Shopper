import Swal from "sweetalert2";

export function showSuccessToast(title) {
  Swal.fire({
    position: "top-end",
    icon: "success",
    title,
    showConfirmButton: false,
    timer: 1500,
    toast: true,
  });
}

export function showErrorToast(title) {
  Swal.fire({
    position: "top-end",
    icon: "error",
    title,
    showConfirmButton: false,
    timer: 1500,
    toast: true,
  });
}

