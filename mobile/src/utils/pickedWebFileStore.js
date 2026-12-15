let pickedWebFile = null;

export function setPickedWebFile(file) {
  pickedWebFile = file || null;
}

export function getPickedWebFile() {
  return pickedWebFile;
}
