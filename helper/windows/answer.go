package main

import (
	"errors"
	"io"
	"net/http"
)

const maxAnswer = 4 << 20

var errNotOK = errors.New("the other side did not answer 200")

// answerWith sends the request and passes its answer on. An error means that
// nothing was written yet.
func answerWith(w http.ResponseWriter, request *http.Request, onlyOK bool) error {
	response, err := client.Do(request)
	if err != nil {
		return err
	}
	defer response.Body.Close()
	if onlyOK && response.StatusCode == http.StatusNoContent { // Bing says "nothing found" this way.
		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write([]byte("[]"))
		return nil
	}
	if onlyOK && response.StatusCode != http.StatusOK {
		return errNotOK
	}
	body, err := io.ReadAll(io.LimitReader(response.Body, maxAnswer))
	if err != nil {
		return err
	}
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(response.StatusCode)
	_, _ = w.Write(body)
	return nil
}
