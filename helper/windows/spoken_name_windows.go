package main

import (
	"syscall"
	"unsafe"
)

var (
	ole32                      = syscall.NewLazyDLL("ole32.dll")
	oleacc                     = syscall.NewLazyDLL("oleacc.dll")
	oleaut32                   = syscall.NewLazyDLL("oleaut32.dll")
	coInitialize               = ole32.NewProc("CoInitializeEx")
	accessibleObjectFromWindow = oleacc.NewProc("AccessibleObjectFromWindow")
	freeString                 = oleaut32.NewProc("SysFreeString")
	accessibleID               = syscall.GUID{Data1: 0x618736e0, Data2: 0x3c3d, Data3: 0x11cf, Data4: [8]byte{0x81, 0x0c, 0x00, 0xaa, 0x00, 0x38, 0x9b, 0x71}}
)

const (
	objectClient = 0xFFFFFFFC
	numberValue  = 3 // VT_I4
)

type accessible struct {
	calls *struct {
		queryInterface, addRef, release             uintptr
		typeInfoCount, typeInfo, idsOfNames, invoke uintptr
		parent, childCount, child, name             uintptr
	}
}

type variant struct {
	kind  uint16
	_     [6]byte
	value [2]uintptr
}

// spokenNameOf returns what a screen reader says for a window, or "". Chrome says
// there, and not in the title, that a window is private.
func spokenNameOf(window uintptr) string {
	var object *accessible
	accessibleObjectFromWindow.Call(window, objectClient, uintptr(unsafe.Pointer(&accessibleID)), uintptr(unsafe.Pointer(&object)))
	if object == nil {
		return ""
	}
	defer syscall.SyscallN(object.calls.release, uintptr(unsafe.Pointer(object)))
	self := variant{kind: numberValue}
	var name *uint16
	syscall.SyscallN(object.calls.name, uintptr(unsafe.Pointer(object)), uintptr(unsafe.Pointer(&self)), uintptr(unsafe.Pointer(&name)))
	if name == nil {
		return ""
	}
	defer freeString.Call(uintptr(unsafe.Pointer(name)))
	length := *(*uint32)(unsafe.Add(unsafe.Pointer(name), -4)) / 2
	return syscall.UTF16ToString(unsafe.Slice(name, length))
}
